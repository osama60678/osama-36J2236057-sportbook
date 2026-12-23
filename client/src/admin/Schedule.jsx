import {useState} from 'react'
import {Link} from 'react-router-dom'

const dateAt=ms=>new Date(ms+14400000).toISOString().slice(0,10)
const clock=ms=>new Date(ms+14400000).toISOString().slice(11,16)
const stamp=(day,hour)=>Date.parse(day+'T'+hour+':00+04:00')
const dayMs=86400000
export default function Schedule({data,update,now}){
  const {facilities,blocks,bookings}=data
  const [fid,setFid]=useState(facilities[0]?._id)
  const [day,setDay]=useState(()=>dateAt(Date.now()))
  const [form,setForm]=useState({})
  const f=facilities.find(f=>f._id===fid)
  if(!f)return <section>No facility available. <Link to="/addfacility">Add New Facility</Link></section>
  const open=stamp(day,f.openingTime)
  const close=stamp(day,f.closingTime)+(f.closingTime<f.openingTime?dayMs:0)
  const entries=[...blocks,...bookings].filter(b=>b.facilityId===fid&&b.status!=='Cancelled').map(b=>{
    const a=stamp(b.bookingDate,b.startTime)
    return {...b,a,z:a+b.duration*3600000}
  }).filter(b=>b.a<close&&b.z>open).sort((x,y)=>x.a-y.a)
  let cursor=open
  const slots=[]
  for(const b of entries){
    if(cursor<b.a)slots.push({a:cursor,z:b.a,status:'Available'})
    slots.push(b)
    cursor=Math.max(cursor,b.z)
  }
  if(cursor<close)slots.push({a:cursor,z:close,status:'Available'})
  function changeDay(value){if(value){setDay(value);setForm({})}}
  async function save(e){
    e.preventDefault()
    const fields=new FormData(e.currentTarget)
    const body={facilityId:fid,id:form.id,bookingDate:fields.get('day'),startTime:fields.get('start'),endTime:fields.get('end'),reason:fields.get('reason'),repeat:fields.has('repeat')}
    if(await update('blocks',body,'post'))setForm({key:Date.now()})
  }
  return <>
    <section className="bar">
      <label>Facility <select value={fid} onChange={e=>{setFid(e.target.value);setForm({})}}>{facilities.map(f=><option key={f._id} value={f._id}>{f.facilityName}</option>)}</select></label>
      <label>Select Date <input type="date" value={day} onChange={e=>changeDay(e.target.value)}/></label>
      <Link to={'/editfacility/'+fid}>Edit opening hours</Link>
      <p>Oman GST · {f.openingTime} – {f.closingTime}</p>
    </section>
    <div className="bar">{[-3,-2,-1,0,1,2,3].map(i=>{
      const d=dateAt(open+i*dayMs)
      return <button key={i} className={i===0?'primary':''} onClick={()=>changeDay(d)}>{new Date(d).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'})}</button>
    })}</div>
    <section><h2>{day} · {f.facilityName}</h2>
      <table><tbody>{slots.map(b=><tr key={b._id||b.a}>
        <td>{clock(b.a)} – {clock(b.z)} {dateAt(b.z)!==day?'(+1 day)':''}</td>
        <td className={b.status==='Available'?'Confirmed':b.status==='Blocked'?'Cancelled':''}>{b.status}</td>
        <td>{b.reason||b.email||f.price+' OMR / hour'}</td>
        <td>{b.email?<Link to={'/admin/bookings?q='+b._id}>View booking</Link>:b.z>now&&(!b._id||b.a>now)&&<>
          <button onClick={()=>setForm({id:b._id,a:b.a,z:b.z,reason:b.reason})}>{b._id?'Edit block':'Block time'}</button>
          {b._id&&<button onClick={async()=>{if(confirm('Remove this block?')&&await update('blocks/'+b._id,null,'delete'))setForm({})}}>Remove</button>}
        </>}</td>
      </tr>)}</tbody></table>
    </section>
    <section><h2>{form.id?'Edit block':'Block time'}</h2>
      <form key={[day,fid,form.a,form.key].join()} className="bar" onSubmit={save}>
        <label>Date <input type="date" required name="day" defaultValue={form.a?dateAt(form.a):day}/></label>
        <label>Start Time <input type="time" required name="start" defaultValue={form.a?clock(form.a):f.openingTime}/></label>
        <label>End Time <input type="time" required name="end" defaultValue={form.z?clock(form.z):f.closingTime}/></label>
        <input required maxLength={500} name="reason" placeholder="Reason" defaultValue={form.reason}/>
        {!form.id&&<label><input type="checkbox" name="repeat"/> Weekly (4 dates)</label>}
        <button className="primary">{form.id?'Save changes':'Save block'}</button>
        {form.id&&<button type="button" onClick={()=>setForm({})}>Cancel</button>}
      </form>
    </section>
    <div className="notice">Past times are read-only. Reservations and blocks cannot overlap.</div>
  </>
}
