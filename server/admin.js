import mongoose from 'mongoose'
import {randomBytes} from 'node:crypto'
import User from './models/Users.js'
import Booking from './models/Bookings.js'
import Facility from './models/Facilities.js'

export const Block=mongoose.model('TimeBlock',new mongoose.Schema({
  isDemo:{type:Boolean,default:false},
  facilityId:String, bookingDate:String, startTime:String, duration:Number,
  reason:String, status:{type:String,default:'Blocked'}
},{timestamps:true}))
export const Review=mongoose.model('Review',new mongoose.Schema({
  isDemo:{type:Boolean,default:false},
  bookingId:{type:String,unique:true}, facilityId:String, email:String, author:String,
  rating:Number, comment:String, reason:String, status:{type:String,default:'Pending'}
},{timestamps:true}))

const sessions=new Map()
const expire=()=>{for(const [key,s] of sessions)if(s.until<=Date.now())sessions.delete(key)}
setInterval(expire,60000).unref()
export function issueSession(user,res){
  if(user.suspended)return res.status(403).json({message:'Account suspended'})
  const token=randomBytes(32).toString('hex')
  sessions.set(token,{id:user.id,until:Date.now()+8*3600000,password:user.password,role:user.role})
  const {email,uname,phone,role,profile,_id}=user
  res.json({token,user:{email,uname,phone,role,profile,_id},message:'success'})
}
function fail(message,status=400){throw Object.assign(new Error(message),{status})}
function words(s,max=500){
  if(typeof s!=='string'||!s.trim()||s.length>max)fail('Enter a valid value (max '+max+' characters)')
  return s.trim()
}
const time=(b)=>Date.parse(b.bookingDate+'T'+b.startTime+':00+04:00')
const end=b=>time(b)+b.duration*3600000
export function validDate(day,hour){
  return typeof day==='string' && typeof hour==='string' && /^\d{4}-\d\d-\d\d$/.test(day) &&
    /^([01]\d|2[0-3]):[0-5]\d$/.test(hour) && Number.isFinite(Date.parse(day)) &&
    new Date(day).toISOString().slice(0,10)===day
}
const conflict=(rows,a,b)=>rows.some(r=>time(r)<b && end(r)>a)
export async function overlaps(facilityId,a,b){
  return conflict(await Block.find({facilityId}),a,b)
}
// Serialize reservations and schedule changes in this single Express process.
let queue=Promise.resolve()
export function serial(handler){
  return (req,res,next)=>{
    const run=queue.then(()=>handler(req,res,next))
    queue=run.catch(()=>{})
    return run
  }
}
function wrap(fn){
  return async(req,res,next)=>{
    try {await fn(req,res,next)}
    catch(e){
      const code=e.status|| (e.code===11000?409:e.name==='CastError'?400:500)
      res.status(code).json({message:e.status?e.message:code===409?'Already submitted':'Unable to process request'})
    }
  }
}
const adminPaths=['/admin','/users','/saveFacility','/updateFacility','/delFacility']
export function installAdmin(app){
  app.post('/logout',(req,res)=>{
    sessions.delete(req.get('Authorization')?.slice(7))
    res.sendStatus(204)
  })
  app.use([...adminPaths,'/saveBooking','/cancelBooking','/getMyBookings','/submitReview'],wrap(async(req,res,next)=>{
    const key=req.get('Authorization')?.match(/^Bearer (\w+)$/)?.[1]
    const session=sessions.get(key)
    if(!session||session.until<=Date.now())fail('Please log in again',401)
    const user=await User.findById(session.id)
    if(!user||user.suspended||session.password!==user.password||session.role!==user.role)fail('Session no longer valid',401)
    req.actor=user
    const endpoint=req.baseUrl.split('/').filter(Boolean).at(-1).toLowerCase()
    if(['savebooking','cancelbooking'].includes(endpoint)){
      if(req.body?.email!==user.email)fail('Account mismatch',403)
      if(endpoint==='cancelbooking' && typeof req.body._id!=='string')fail('Invalid booking')
    }
    next()
  }))
  app.use(adminPaths,(req,res,next)=>{
    if(req.actor?.role!=='admin')return res.status(403).json({message:'Administrator required'})
    next()
  })
  app.get('/getMyBookings/:email',wrap(async(req,res,next)=>{
    if(req.params.email!==req.actor.email)fail('Account mismatch',403)
    next()
  }))
  app.get('/admin/data',wrap(async(req,res)=>{
    const [users,facilities,bookings,blocks,reviews]=await Promise.all([
      User.find({},'uname email role suspended suspensionReason').sort({_id:-1}),
      Facility.find({},'facilityName openingTime closingTime price wilayat'),
      Booking.find().sort({_id:-1}), Block.find().sort({bookingDate:1,startTime:1}), Review.find().sort({_id:-1})
    ])
    res.json({users,facilities,bookings,blocks,reviews})
  }))
  app.patch('/admin/users/:id',serial(wrap(async(req,res)=>{
    const user=await User.findById(req.params.id)
    if(!user||user.id===req.actor.id)fail('Cannot change this account')
    const {role,suspended,reason}=req.body
    if(['user','admin'].includes(role))user.role=role
    else if(typeof suspended==='boolean'){
      user.suspended=suspended
      user.suspensionReason=suspended?words(reason):''
    }else fail('Invalid account update')
    await user.save()
    for(const [key,s] of sessions)if(s.id===user.id)sessions.delete(key)
    res.json({message:'Account updated'})
  })))
  app.patch('/admin/bookings/:id',serial(wrap(async(req,res)=>{
    const b=await Booking.findById(req.params.id)
    const {status,reason}=req.body
    if(!b||['Cancelled','Completed'].includes(b.status))fail('Booking is closed')
    if(status==='Cancelled'){
      if(time(b)<=Date.now())fail('Booking already started')
      b.cancellationReason=words(reason)
    }else if(status==='Completed'){
      if(end(b)>Date.now()||b.status!=='Confirmed')fail('Only finished confirmed bookings can be completed')
    }else if(status!=='Confirmed'||b.status!=='Pending')fail('Invalid status change')
    b.status=status
    await b.save()
    res.json({message:'Booking updated'})
  })))
  app.post('/admin/blocks',serial(wrap(async(req,res)=>{
    const {facilityId,bookingDate,startTime,endTime,id,repeat}=req.body
    if(!validDate(bookingDate,startTime)||!validDate(bookingDate,endTime)||startTime===endTime)fail('Invalid interval')
    const f=await Facility.findById(words(facilityId))
    if(!f)fail('Facility unavailable')
    const old=id?await Block.findById(words(id)):null
    if(id&&(!old||time(old)<=Date.now()||old.facilityId!==facilityId))fail('Cannot edit block')
    const blocks=await Block.find({facilityId})
    const taken=[...blocks.filter(b=>b.id!==id),...await Booking.find({facilityId,status:{$ne:'Cancelled'}})]
    const rows=[]
    for(let i=0;i<(repeat===true&&!id?4:1);i++){
      const day=new Date(Date.parse(bookingDate)+i*604800000).toISOString().slice(0,10)
      const row={facilityId,bookingDate:day,startTime,reason:words(req.body.reason)}
      const a=time(row), b=time({...row,startTime:endTime})+(endTime<startTime?86400000:0)
      let open=time({...row,startTime:f.openingTime}),close=time({...row,startTime:f.closingTime})
      if(close<open){if(a<open)open-=86400000;else close+=86400000}
      if(a<=Date.now()||a<open||b>close)fail('Select future times within operating hours')
      if(conflict(taken,a,b))fail('Overlapping reservation or block on '+day,409)
      rows.push({...row,duration:(b-a)/3600000})
    }
    if(old)await Block.updateOne({_id:id},{$set:rows[0]})
    else await Block.insertMany(rows)
    res.json({message:'Schedule updated'})
  })))
  app.delete('/admin/blocks/:id',serial(wrap(async(req,res)=>{
    const b=await Block.findById(req.params.id)
    if(!b||time(b)<=Date.now())fail('Only future blocks can be removed')
    await b.deleteOne()
    res.json({message:'Block removed'})
  })))
  app.post('/submitReview',wrap(async(req,res)=>{
    const {bookingId,rating,comment}=req.body
    const b=await Booking.findById(words(bookingId))
    if(!b||b.email!==req.actor.email||!['Confirmed','Completed'].includes(b.status)||end(b)>Date.now())fail('Finished booking required',403)
    if(!Number.isInteger(rating)||rating<1||rating>5)fail('Choose a rating')
    await Review.create({bookingId:b.id,facilityId:b.facilityId,email:b.email,author:req.actor.uname,rating,comment:words(comment,1000)})
    res.json({message:'Submitted for approval'})
  }))
  app.get('/reviews/:id',wrap(async(req,res)=>{
    res.json(await Review.find({facilityId:req.params.id,status:'Approved'},'author rating comment createdAt').sort({_id:-1}))
  }))
  app.patch('/admin/reviews/:id',wrap(async(req,res)=>{
    const {status,reason}=req.body
    if(!['Approved','Hidden'].includes(status))fail('Invalid review status')
    const r=await Review.findByIdAndUpdate(req.params.id,{status,reason:status==='Hidden'?words(reason):''})
    if(!r)fail('Review missing',404)
    res.json({message:'Review updated'})
  }))
}
