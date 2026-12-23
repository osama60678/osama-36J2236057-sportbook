import {useEffect,useState} from 'react'
import {Link,useNavigate,useParams} from 'react-router-dom'
import {useDispatch} from 'react-redux'
import axios from 'axios'
import {api} from '../features/session'
import {saveFacility,updateFacility} from '../features/FacilitySlice'
import FacilityLayout from '../admin/FacilityLayout'
import map from '../admin/images/c25f515b45e88ecb.png'
import pin from '../admin/images/c7f19f2fdd3108b1.svg'
import upload from '../admin/images/431d8de4a290d1e2.svg'

const amenities=['Indoor Facility','Changing Rooms','Parking','Café','Water','First Aid','Equipment Rental']
const sports=['Football','Padel','Tennis','Basketball','Volleyball','Swimming']
async function compress(file){
  if(!['image/jpeg','image/png'].includes(file.type)||file.size>5*1024*1024)throw Error('Choose a JPG or PNG up to 5 MB.')
  const bitmap=await createImageBitmap(file)
  const canvas=document.createElement('canvas')
  const scale=Math.min(1,1400/Math.max(bitmap.width,bitmap.height))
  canvas.width=bitmap.width*scale
  canvas.height=bitmap.height*scale
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='white'
  ctx.fillRect(0,0,canvas.width,canvas.height)
  ctx.drawImage(bitmap,0,0,canvas.width,canvas.height)
  bitmap.close()
  for(const quality of [.86,.7,.5]){
    const data=canvas.toDataURL('image/jpeg',quality)
    if(data.length<1500000)return data
  }
  throw Error('Choose a smaller photo.')
}
function Editor({facility:f}){
  const dispatch=useDispatch()
  const navigate=useNavigate()
  const [photos,setPhotos]=useState(f.image?[f.image,...(f.photos||[])]:[])
  const [url,setUrl]=useState('')
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const [coords,setCoords]=useState(f.coordinates||'')
  const [location,setLocation]=useState(f.locationUrl||'')
  const parts=coords.split(',').map(Number)
  const valid=/^-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?$/.test(coords.trim())&&Math.abs(parts[0])<=90&&Math.abs(parts[1])<=180
  const mapUrl=valid?'https://www.google.com/maps?q='+parts.join(','):location
  async function addFiles(files){
    if(!files.length||busy)return
    if(files.length+photos.length>5)return setError('Up to five photos per facility.')
    setBusy(true)
    setError('')
    try{
      const added=[]
      for(const file of files)added.push(await compress(file))
      setPhotos([...photos,...added])
    }catch(err){setError(err.message)}
    finally{setBusy(false)}
  }
  async function save(e){
    e.preventDefault()
    const form=new FormData(e.currentTarget)
    const values=Object.fromEntries(form)
    const images=url.trim()?[...photos,url.trim()]:photos
    if(!images.length||images.length>5)return setError('Add one to five photos or enter an image URL.')
    if(coords&&!valid)return setError('Enter a valid latitude and longitude.')
    if(!/^https?:\/\//i.test(mapUrl))return setError('Enter coordinates or a valid map link.')
    if(values.openingTime===values.closingTime)return setError('Opening and closing times must differ.')
    setBusy(true)
    const payload={...values,amenities:form.getAll('amenities'),coordinates:coords,locationUrl:mapUrl,image:images[0],photos:images.slice(1)}
    try{
      await dispatch(f._id?updateFacility({...payload,_id:f._id}):saveFacility(payload)).unwrap()
      navigate('/admin',{replace:true,state:{message:f._id?'Facility updated':'Facility added'}})
    }catch(err){setError(String(err));setBusy(false)}
  }
  function field(label,name,type='text',props={}){
    return <label>{label} *<input required type={type} name={name} defaultValue={f[name]??''} {...props}/></label>
  }
  return <form onSubmit={save}>
    <fieldset disabled={busy} className="fmGrid">
      <div className="fmStack">
        <section><h2>Facility details</h2>
          {field('Facility Name','facilityName','text',{minLength:3,pattern:'.*\\S.*'})}
          <div className="fmPair">
            <label>Sport Type *<select name="sportType" required defaultValue={f.sportType||''}><option value="">Select sport</option>
              {[...new Set([...sports,f.sportType].filter(Boolean))].map(s=><option key={s}>{s}</option>)}</select></label>
            {field('Location (Wilayat)','wilayat')}
          </div>
          <label>Description *<textarea rows="3" name="description" required defaultValue={f.description}/></label>
          <div className="fmPair">{field('Price Per Hour (OMR)','price','number',{min:0.001,step:0.001})}{field('Capacity (Players)','capacity','number',{min:2,max:100})}</div>
          <small>Enter a positive hourly rate and a capacity between 2 and 100 players. Required fields are marked *.</small>
        </section>
        <section><h2>Amenities</h2><div className="fmRow">{amenities.map(a=><label className="fmCheck" key={a}>
          <input type="checkbox" name="amenities" value={a} defaultChecked={f.amenities?.includes(a)}/>{a}
        </label>)}</div></section>
        <section><h2>Publication &amp; hours</h2>
          <label>Facility Status<select name="status" defaultValue={f.status||'Draft'}><option>Draft</option><option>Active</option><option>Inactive</option></select></label>
          <div className="fmPair">{field('Opening Time','openingTime','time')}{field('Closing Time','closingTime','time')}</div>
          <small>All hours use Oman GST. Only active facilities appear to players.</small>
          {f._id&&<Link to="/admin/timeslots">Manage Time Slots →</Link>}
        </section>
      </div>
      <div className="fmStack">
        <section><h2>Facility Images *</h2>
          {photos.length>0&&<><img className="fmCover" src={photos[0]} alt="Facility cover"/>
            <div className="fmRow">{photos.map((photo,i)=><div key={i}>
              <button type="button" title="Set cover" onClick={()=>setPhotos([photo,...photos.filter((_,j)=>j!==i)])}>{i?'Photo '+(i+1):'Cover photo'}</button>
              <button type="button" aria-label={'Remove photo '+(i+1)} onClick={()=>setPhotos(photos.filter((_,j)=>j!==i))}> ×</button>
            </div>)}</div></>}
          {photos.length<5&&<>
            <label className="fmDrop" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();addFiles([...e.dataTransfer.files])}}>
              <img src={upload} alt=""/>Drop images or choose files<small>JPG or PNG · Max 5 MB each · Up to 5 images</small>
              <input type="file" multiple accept="image/jpeg,image/png" onChange={e=>{addFiles([...e.target.files]);e.target.value=''}}/>
            </label>
            <label>Or add image URL<input type="url" value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://…"/></label>
          </>}
        </section>
        <section><h2>Select Location on Map *</h2>
          <a className="fmMap" target="_blank" rel="noreferrer" href={/^https?:\/\//i.test(mapUrl)?mapUrl:'https://www.google.com/maps/search/'+encodeURIComponent(f.address||'Muscat Oman')}>
            <img src={map} alt="Illustrative map of Muscat"/><img src={pin} alt=""/>Open Google Maps ↗
          </a>
          {field('Address','address')}
          <label>Latitude, Longitude<input value={coords} onChange={e=>setCoords(e.target.value)} placeholder="23.6470, 58.1740"/></label>
          <label>Google Maps link<input type="url" value={valid?mapUrl:location} readOnly={valid} onChange={e=>setLocation(e.target.value)}/></label>
          <small>Map shown is illustrative. Paste coordinates or a Google Maps link. Coordinates take priority.</small>
        </section>
      </div>
    </fieldset>
    {error&&<p role="alert" className="fmNotice red">{error}</p>}
    <div className="fmRow"><button className="fmBtn green" disabled={busy}>{busy?'Please wait…':f._id?'Save Changes':'Save Facility'}</button>
      <Link className="fmBtn" to="/admin">Cancel</Link></div>
  </form>
}
export default function AddFacility(){
  const {id}=useParams()
  const [record,setRecord]=useState(null)
  useEffect(()=>{
    if(!id)return
    let active=true
    axios.get(api+'/admin/facilities/'+id).then(r=>{if(active)setRecord(r.data)}).catch(()=>{if(active)setRecord(false)})
    return ()=>{active=false}
  },[id])
  return <FacilityLayout title={id?'Edit Facility':'Add New Facility'} subtitle="Manage facility information, images and availability">
    {!id||record?._id===id?<Editor key={id||'new'} facility={id?record:{}}/>:record===false?<Link to="/admin">Facility unavailable · Return to list</Link>:<p>Loading…</p>}
  </FacilityLayout>
}
