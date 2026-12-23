import Facility from './models/Facilities.js'
import Booking from './models/Bookings.js'
import {serial} from './admin.js'

const safeUrl=value=>typeof value==='string'&&/^https?:\/\/[^\s]+$/i.test(value)
const picture=value=>value==='/demo-pitch.png'||safeUrl(value)||(typeof value==='string'&&value.length<1500000&&/^data:image\/(jpeg|png);base64,[A-Za-z0-9+/]+=*$/.test(value))
const allowed=['Indoor Facility','Changing Rooms','Parking','Café','Water','First Aid','Equipment Rental']

export function installFacilities(app){
  app.get('/admin/facilities',async(req,res)=>{
    const facilities=await Facility.find({},'facilityName sportType wilayat address price status capacity openingTime closingTime description').sort({_id:-1})
    const bookings=await Booking.find({status:{$ne:'Cancelled'}},'facilityId bookingDate startTime duration')
    const ids=new Set(bookings.filter(ongoing).map(b=>b.facilityId))
    res.json(facilities.map(f=>({...f.toObject(),protected:ids.has(f.id)})))
  })
  app.get('/admin/facilities/:id',async(req,res)=>{
    const f=await Facility.findById(req.params.id)
    if(!f)return res.status(404).json({message:'Facility not found'})
    res.json(f)
  })
  app.patch('/admin/facilities/:id',serial(async(req,res)=>{
    const {status}=req.body
    if(!['Active','Inactive','Draft'].includes(status))return res.status(400).json({message:'Invalid status'})
    const f=await Facility.findByIdAndUpdate(req.params.id,{$set:{status}})
    if(!f)return res.status(404).json({message:'Facility not found'})
    res.json({message:'Status updated'})
  }))
  function save(edit){
    return serial(async(req,res)=>{
      try{
        const b=req.body
        const f=edit?await Facility.findById(b._id):new Facility()
        if(!f)return res.status(404).json({message:'Facility not found'})
        const photos=b.photos??[]
        if(!Array.isArray(photos)||photos.length>4||!photos.every(picture)||!picture(b.image)||!safeUrl(b.locationUrl))
          return res.status(400).json({message:'Check image and location links.'})
        if(![b.openingTime,b.closingTime].every(v=>/^([01]\d|2[0-3]):[0-5]\d$/.test(v))||b.openingTime===b.closingTime||!(b.price>0)||!Number.isInteger(+b.capacity)||b.capacity<1)
          return res.status(400).json({message:'Check opening hours, rate and capacity.'})
        for(const key of ['facilityName','sportType','wilayat','address','description','price','capacity','image','locationUrl','openingTime','closingTime','status','photos','coordinates']){
          if(b[key]!==undefined)f[key]=b[key]
        }
        if(Array.isArray(b.amenities))f.amenities=allowed.filter(a=>b.amenities.includes(a))
        await f.save()
        res.json({facility:{_id:f.id},message:edit?'Facility updated':'Facility added'})
      }catch{res.status(400).json({message:'Unable to save facility. Check the entered details.'})}
    })
  }
  app.post('/saveFacility',save(false))
  app.put('/updateFacility',save(true))
  app.delete('/delFacility/:fid',serial(async(req,res)=>{
    const f=await Facility.findById(req.params.fid)
    if(!f)return res.status(404).json({message:'Facility not found'})
    const bookings=await Booking.find({facilityId:f.id,status:{$ne:'Cancelled'}})
    if(bookings.some(ongoing))return res.status(409).json({message:'This facility has current or upcoming bookings. Deactivate it instead.'})
    await f.deleteOne()
    res.json({facility:{_id:f.id},message:'Facility deleted'})
  }))
}

function ongoing(b){
  return Date.parse(b.bookingDate+'T'+b.startTime+':00+04:00')+b.duration*3600000>Date.now()
}
