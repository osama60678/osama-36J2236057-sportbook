import axios from 'axios'
import {useState,useEffect,useCallback} from 'react'
import {useSelector} from 'react-redux'
import {Link,useSearchParams} from 'react-router-dom'
import {api} from '../features/session'
import Schedule from './Schedule'
import './live.css'
import buildings from './images/418d0693b19187a0.svg'
import calendar from './images/c2199810900b746c.svg'
import people from './images/63a81c760dfdc57d.svg'
import wallet from './images/0a1ac0b3c6af3185.svg'

const titles={Dashboard:['Dashboard','Welcome back, Admin'],TimeSlots:['Availability & Time Slots','Set availability and prevent overlapping bookings'],Users:['Manage Users','View player accounts, account status and role access'],Bookings:['Manage Bookings','View reservations, update status and manage cancellations'],Reviews:['Review Moderation','Review feedback before it appears on facility pages']}
const start=b=>Date.parse(b.bookingDate+'T'+b.startTime+':00+04:00')
const includes=(q,...fields)=>fields.join(' ').toLowerCase().includes(q.trim().toLowerCase())
function csv(name,rows){
  const quote=v=>'"'+String(v??'').replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"'
  const data=rows.map(row=>row.map(quote).join(',')).join('\r\n')
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob(['\ufeff'+data],{type:'text/csv;charset=utf-8'}))
  a.download=name+'.csv'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function reasonFor(action){
  return window.prompt(action+' — enter a reason')?.trim()
}
function Select({label,options,value,change}){
  return <select aria-label={label} value={value} onChange={e=>change(e.target.value)}>
    <option value="">{label}</option>{options.map(o=><option key={o} value={o}>{o}</option>)}
  </select>
}
export default function LiveAdmin({page}){
  const me=useSelector(s=>s.user.user)
  const [params]=useSearchParams()
  const [data,setData]=useState(null)
  const [busy,setBusy]=useState(false)
  const [now,setNow]=useState(Date.now)
  const [message,setMessage]=useState('')
  const [q,search]=useState(params.get('q')||'')
  const [status,filter]=useState(page==='Reviews'?'Pending':'')
  const [role,setRole]=useState('')
  const [fid,setFid]=useState('')
  const [rating,setRating]=useState('')
  const [sort,setSort]=useState('Newest first')
  const [from,setFrom]=useState('')
  const [to,setTo]=useState('')
  const [selected,select]=useState('')
  const load=useCallback(async()=>{
    const result=await axios.get(api+'/admin/data')
    setData(result.data)
    setNow(Date.now())
  },[])
  useEffect(()=>{
    const refresh=()=>load().catch(()=>setMessage('Unable to load records. Check connection or sign in again.'))
    refresh()
    window.addEventListener('focus',refresh)
    return ()=>window.removeEventListener('focus',refresh)
  },[load])
  async function update(path,body,method='patch'){
    setBusy(true)
    setMessage('')
    try{
      const r=await axios({url:api+'/admin/'+path,method,data:body})
      setMessage(r.data.message)
      await load()
      return true
    }catch(e){setMessage(e.response?.data?.message||'Unable to refresh data. Check connection.');return false}
    finally{setBusy(false)}
  }
  if(!data)return <div className="sb19">{message||'Loading…'}</div>
  const {facilities,users,bookings,reviews}=data
  const facility=id=>facilities.find(f=>f._id===id)?.facilityName||'Removed facility'
  const player=email=>users.find(u=>u.email===email)?.uname||email
  const summary=page==='Dashboard'
  const userRows=users.filter(u=>includes(q,u.uname,u.email)&&(!role||role===u.role)&&(!status||(status==='Admins'?u.role==='admin':u.suspended===(status==='Suspended'))))
  const rows=summary?bookings.slice(0,3):bookings.filter(b=>includes(q,b.email,player(b.email),b._id,facility(b.facilityId))&&(!fid||fid===b.facilityId)&&(!status||status===b.status)&&(!from||b.bookingDate>=from)&&(!to||b.bookingDate<=to))
  const feedback=reviews.filter(r=>includes(q,r.comment,r.author,facility(r.facilityId))&&(!status||r.status===status)&&(!fid||r.facilityId===fid)&&(!rating||+rating===r.rating))
  if(sort==='Oldest first')feedback.reverse()
  const metrics=[['Total Facilities',facilities.length,buildings],['Total Bookings',bookings.length,calendar],['Active Users',users.filter(u=>!u.suspended).length,people],['Booking value',bookings.filter(b=>['Confirmed','Completed'].includes(b.status)).reduce((n,b)=>n+b.totalPrice,0).toFixed(3)+' OMR',wallet]]
  const searchBox=<input type="search" placeholder={'Search '+page.toLowerCase()+'…'} value={q} onChange={e=>search(e.target.value)}/>
  const facilityBox=<select aria-label="Facility" value={fid} onChange={e=>setFid(e.target.value)}><option value="">All facilities</option>{facilities.map(f=><option key={f._id} value={f._id}>{f.facilityName}</option>)}</select>
  const booking=rows.find(b=>b._id===selected)||(!summary&&rows[0])
  const account=userRows.find(u=>u._id===selected)||userRows[0]
  const tabs=options=><div className="liveTabs">{options.map(s=><button type="button" className={status===s?'activeTab':''} key={s} onClick={()=>filter(s)}>{s||'All'}</button>)}</div>
  function changeBooking(status){
    const reason=status==='Cancelled'?reasonFor('Cancel reservation'):''
    if(status==='Cancelled'?!reason:!confirm('Change booking to '+status+'?'))return
    update('bookings/'+booking._id,{status,reason})
  }
  function suspend(u){
    const reason=u.suspended?'':reasonFor('Suspend '+u.email+' and end access')
    if(!u.suspended&&!reason)return
    update('users/'+u._id,{suspended:!u.suspended,reason})
  }
  return <main className="sb19 live">
    <header><h1>{titles[page][0]}</h1><p>{titles[page][1]}</p></header>
    {message&&<div className="notice" role="status">{message} <button onClick={()=>setMessage('')}>Dismiss</button></div>}
    <fieldset disabled={busy}>
    {summary&&<>
      <small>All-time totals · Oman GST · Booking value includes confirmed and completed reservations</small>
      <div className="metrics">{metrics.map(([label,value,icon])=><section key={label}><p><img src={icon} alt=""/> {label}</p><strong>{value}</strong></section>)}</div>
    </>}
    {page==='Bookings'&&<section className="bar">{searchBox}{facilityBox}
      <Select label="All statuses" options={['Pending','Confirmed','Completed','Cancelled']} value={status} change={filter}/>
      <label>From <input type="date" value={from} onChange={e=>setFrom(e.target.value)}/></label>
      <label>To <input type="date" value={to} onChange={e=>setTo(e.target.value)}/></label>
      <button onClick={()=>csv('Bookings',[['ID','Email','Facility','Date','Time','Hours','Status','OMR'],...rows.map(b=>[b._id,b.email,facility(b.facilityId),b.bookingDate,b.startTime,b.duration,b.status,b.totalPrice])])}>Export Bookings</button>
    </section>}
    {(summary||page==='Bookings')&&<>
      <section><h2>{summary?'Recent Bookings':'Bookings'}</h2>
      <table><thead><tr>{['User','Facility','Date & Time','Status','Amount','Actions'].map(t=><th key={t}>{t}</th>)}</tr></thead>
      <tbody>{rows.map(b=><tr key={b._id}><td>{player(b.email)}</td><td>{facility(b.facilityId)}</td><td>{b.bookingDate}<br/>{b.startTime} · {b.duration} h</td><td className={b.status}>{b.status}</td><td>{b.totalPrice} OMR</td>
      <td>{summary?<Link to={'/admin/bookings?q='+b._id}>View</Link>:<button onClick={()=>select(b._id)}>View</button>}</td></tr>)}</tbody></table>
      <div className="bar">{rows.length} of {bookings.length} bookings {summary&&<Link className="action" to="/admin/bookings">View All Bookings</Link>}</div></section>
      {summary?<div className="bar"><Link className="primary action" to="/addfacility">＋ Add New Facility</Link><Link className="action" to="/admin/timeslots">Manage Time Slots</Link></div>:booking&&
      <section><h2>Booking details · {booking._id}</h2>
        <p>{player(booking.email)} · {booking.email} · {facility(booking.facilityId)} · {booking.bookingDate} {booking.startTime} GST · {booking.numberOfPlayers} players</p>
        <p>{booking.paymentMethod} · {booking.totalPrice} OMR · {booking.status} {booking.cancellationReason}</p>
        <div className="bar">
        {booking.status==='Pending'&&<button className="primary" onClick={()=>changeBooking('Confirmed')}>Confirm</button>}
        {booking.status==='Confirmed'&&start(booking)+booking.duration*3600000<=now&&<button className="primary" onClick={()=>changeBooking('Completed')}>Mark completed</button>}
        {['Confirmed','Pending'].includes(booking.status)&&start(booking)>now&&<button className="danger" onClick={()=>changeBooking('Cancelled')}>Cancel reservation</button>}
        </div>
      </section>}
    </>}

    {page==='Users'&&<>
      <section className="bar">{searchBox}
        <Select label="All roles" options={['user','admin']} value={role} change={setRole}/>
        <button onClick={()=>csv('Users',[['Name','Email','Role','Status'],...userRows.map(u=>[u.uname,u.email,u.role,u.suspended?'Suspended':'Active'])])}>Export Users</button>
      </section>
      {tabs(['','Active','Suspended','Admins'])}
      <section><h2>Accounts ({userRows.length})</h2>
        <table><thead><tr><th>Name / Email</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>{userRows.map(u=><tr key={u._id}><td>{u.uname}<br/>{u.email}</td><td>{u.role}</td><td className={u.suspended?'Cancelled':'Confirmed'}>{u.suspended?'Suspended':'Active'}</td><td><button onClick={()=>select(u._id)}>View</button> {u.email!==me.email&&<button onClick={()=>suspend(u)}>{u.suspended?'Restore':'Suspend'}</button>}</td></tr>)}</tbody></table>
      </section>
      {account&&<section><h2>Selected user · {account.uname}</h2><p>{account.email} · {account.role} · {bookings.filter(b=>b.email===account.email).length} bookings {account.suspensionReason}</p>
        <div className="bar"><Link className="action" to={'/admin/bookings?q='+encodeURIComponent(account.email)}>View Booking History</Link>
        {account.email!==me.email&&<button onClick={()=>{
          const role=account.role==='admin'?'user':'admin'
          if(confirm('Change '+account.email+' to '+role+'?'))update('users/'+account._id,{role})
        }}>Make {account.role==='admin'?'user':'admin'}</button>}</div>
      </section>}
    </>}
    {page==='Reviews'&&<>
      <section className="bar">{searchBox}{facilityBox}
        <Select label="All ratings" options={[5,4,3,2,1]} value={rating} change={setRating}/>
        <select aria-label="Order" value={sort} onChange={e=>setSort(e.target.value)}><option>Newest first</option><option>Oldest first</option></select>
      </section>
      {tabs(['Pending','Approved','Hidden',''])}
      {!feedback.length&&<section>No matching reviews.</section>}
      {feedback.map(r=><section key={r._id}>
        <h2>{facility(r.facilityId)}</h2><p>{r.author} · {r.createdAt.slice(0,10)} · {r.status}</p>
        <strong style={{color:'#c98200'}}>{'★'.repeat(r.rating)}{'☆'.repeat(5-r.rating)}</strong>
        <div>{r.comment}</div>{r.reason&&<p>Reason · {r.reason}</p>}
        <div className="bar">
        {r.status!=='Approved'&&<button className="primary" onClick={()=>update('reviews/'+r._id,{status:'Approved'})}>Approve</button>}
        {r.status!=='Hidden'&&<button onClick={()=>{const reason=reasonFor('Hide review');if(reason)update('reviews/'+r._id,{status:'Hidden',reason})}}>Hide Review</button>}
        <Link className="action" to={'/admin/bookings?q='+r.bookingId}>View Booking</Link>
        </div>
      </section>)}
      <div className="notice">Only approved reviews contribute to public ratings.</div>
    </>}
    {page==='TimeSlots'&&<Schedule now={now} data={data} update={update}/>}
    </fieldset>
  </main>
}
