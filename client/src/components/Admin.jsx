import {useEffect,useState,useRef} from 'react'
import {Link,useLocation} from 'react-router-dom'
import axios from 'axios'
import {api} from '../features/session'
import FacilityLayout from '../admin/FacilityLayout'
import plus from '../admin/images/8fd7ddaafc3ca9ec.svg'
import download from '../admin/images/01e314f0160ae87b.svg'
import search from '../admin/images/4d8361df5d292ec6.svg'

function exportList(rows){
  const lines=[['Facility','Sport','Wilayat','Rate (OMR)','Status'],...rows.map(f=>[f.facilityName,f.sportType,f.wilayat,f.price,f.status])]
  const quote=x=>'"'+String(x).replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"'
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob(['\ufeff'+lines.map(row=>row.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}))
  a.download='Facilities.csv'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function Filter({title,items,value,onChange}){
  return <select aria-label={title} value={value} onChange={e=>onChange(e.target.value)}>
    <option value="">{title}</option>{items.map(x=><option key={x}>{x}</option>)}
  </select>
}
const statuses=['Active','Draft','Inactive']
export default function Admin(){
  const location=useLocation()
  const [rows,setRows]=useState([])
  const [busy,setBusy]=useState(true)
  const [notice,setNotice]=useState(location.state?.message||'')
  const [filters,set]=useState({q:'',sport:'',place:'',status:'',page:1})
  const [item,choose]=useState(null)
  const dialog=useRef(null)
  const {q,sport,place,status,page}=filters
  const filter=(key,value)=>set({...filters,page:1,[key]:value})
  useEffect(()=>{
    const controller=new AbortController()
    axios.get(api+'/admin/facilities',{signal:controller.signal}).then(r=>setRows(r.data))
      .catch(e=>{if(!axios.isCancel(e))setNotice('Unable to load facilities.')})
      .finally(()=>{if(!controller.signal.aborted)setBusy(false)})
    return ()=>controller.abort()
  },[])
  const options=key=>[...new Set(rows.map(r=>r[key]))].sort()
  const matched=rows.filter(f=>(!place||f.wilayat===place)&&(!sport||sport===f.sportType)&&
    [f.facilityName,f.address,f.wilayat].join(' ').toLowerCase().includes(q.trim().toLowerCase()))
  const visible=matched.filter(f=>!status||status===f.status)
  const pages=Math.max(1,Math.ceil(visible.length/5))
  const current=Math.min(page,pages)
  const offset=(current-1)*5
  function show(f,remove){
    choose({...f,remove})
    dialog.current.showModal()
  }
  async function change(f,next){
    setBusy(true)
    dialog.current.close()
    try{
      if(next)await axios.patch(api+'/admin/facilities/'+f._id,{status:next})
      else await axios.delete(api+'/delFacility/'+f._id)
      setRows(old=>next?old.map(r=>r._id===f._id?{...r,status:next}:r):old.filter(r=>r._id!==f._id))
      setNotice(f.facilityName+' · '+(next||'Deleted'))
    }catch(err){setNotice(err.response?.data?.message||'Unable to update facility.')}
    finally{setBusy(false)}
  }
  return <FacilityLayout title="Manage Facilities" subtitle="Create, update and manage your sports facilities">
    <div className="fmRow">
      <Link className="fmBtn green" to="/addfacility"><img src={plus} alt=""/>Add New Facility</Link>
      <button className="fmBtn" onClick={()=>exportList(visible)} disabled={!visible.length}><img src={download} alt=""/>Export List</button>
    </div>
    {notice&&<div className="fmNotice" role="status">{notice}<button onClick={()=>setNotice('')} aria-label="Dismiss">×</button></div>}
    <section>
      <label>Search facilities<span className="fmSearch"><img alt="" src={search}/><input type="search" placeholder="Search name or location..." value={q} onChange={e=>filter('q',e.target.value)}/></span></label>
      <div className="fmRow">
        <Filter title="All sports" items={options('sportType')} value={sport} onChange={v=>filter('sport',v)}/>
        <Filter title="All locations" items={options('wilayat')} value={place} onChange={v=>filter('place',v)}/>
        <Filter title="All statuses" items={statuses} value={status} onChange={v=>filter('status',v)}/>
      </div>
    </section>
    <div className="fmTabs">{['',...statuses].map(s=><button key={s} aria-pressed={s===status} onClick={()=>filter('status',s)}>
      {s||'All'} ({matched.filter(f=>!s||f.status===s).length})
    </button>)}</div>
    <section><h2>Facility list</h2>
      <div className="fmScroll"><table><thead><tr>{['Facility','Sport / Location','Rate / hour','Status','Actions'].map(t=><th key={t}>{t}</th>)}</tr></thead>
      <tbody>{visible.slice(offset,offset+5).map(f=><tr key={f._id}>
        <td>{f.facilityName}</td><td>{f.sportType} · {f.wilayat}</td><td>{f.price} OMR</td><td className={'fm'+f.status}>{f.status}</td>
        <td><div className="fmActions">
          <button onClick={()=>show(f,false)}>View</button><Link to={'/editfacility/'+f._id}>Edit</Link>
          <button disabled={busy} onClick={()=>change(f,f.status==='Active'?'Inactive':'Active')}>{f.status==='Active'?'Deactivate':f.status==='Draft'?'Publish':'Activate'}</button>
          <button className="red" disabled={busy} onClick={()=>show(f,true)}>Delete</button>
        </div></td>
      </tr>)}</tbody></table></div>
      {busy?<p>Loading…</p>:!visible.length?<p>No matching facilities.</p>:<footer>
        <p>Showing {offset+1}–{Math.min(offset+5,visible.length)} of {visible.length} facilities</p>
        <div className="fmRow">
          {current>1&&<button className="fmBtn" onClick={()=>filter('page',current-1)}>← Previous</button>}
          {Array.from({length:Math.min(3,pages)},(_,i)=>Math.max(1,Math.min(current-1,pages-2))+i).map(n=><button key={n} className={'fmBtn '+(n===current?'green':'')} onClick={()=>filter('page',n)}>{n}</button>)}
          {current<pages&&<button className="fmBtn" onClick={()=>filter('page',current+1)}>Next →</button>}
        </div>
      </footer>}
    </section>
    <small>Facilities with current or upcoming bookings cannot be deleted. Deactivate to stop new reservations while preserving booking history.</small>
    <dialog ref={dialog} aria-labelledby="fmTitle">{item&&<section>
      <h2 id="fmTitle">{item.remove?'Delete facility?':item.facilityName}</h2>
      {item.remove?<p>{item.protected?'This facility has current or upcoming bookings. Deactivate it instead.':'Permanently delete '+item.facilityName+'? This cannot be undone.'}</p>:<>
        <p>{item.sportType} · {item.wilayat} · {item.address}</p><p>{item.description}</p>
        <p>{item.price} OMR / hour · {item.capacity} players · {item.openingTime} – {item.closingTime}</p>
      </>}
      <div className="fmRow"><button className="fmBtn" onClick={()=>dialog.current.close()}>{item.remove?'Cancel':'Close'}</button>
        {item.remove?!item.protected&&<button className="fmBtn danger" onClick={()=>change(item)}>Confirm Delete</button>:<Link className="fmBtn green" to={'/editfacility/'+item._id}>Edit</Link>}
      </div>
    </section>}</dialog>
  </FacilityLayout>
}
