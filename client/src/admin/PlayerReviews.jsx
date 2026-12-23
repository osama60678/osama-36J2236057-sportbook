import {useState,useEffect} from 'react'
import axios from 'axios'
import {api} from '../features/session'

export function ReviewForm({booking}){
  const [done,setDone]=useState(booking.reviewed)
  const [error,setError]=useState('')
  async function send(e){
    e.preventDefault()
    const form=new FormData(e.currentTarget)
    try{
      await axios.post(api+'/submitReview',{bookingId:booking._id,rating:Number(form.get('rating')),comment:form.get('comment')})
      setDone(true)
    }catch(err){setError(err.response?.data.message||'Unable to submit review')}
  }
  return done?<p>Review submitted</p>:<form onSubmit={send}>
    <select className="form-select" aria-label="Rating" name="rating">{[5,4,3,2,1].map(n=><option key={n} value={n}>{'★'.repeat(n)}</option>)}</select>
    <textarea className="form-control my-2" name="comment" required maxLength={1000} placeholder="How was your visit?"/>
    <button className="btn btn-success">Submit review</button>
    {error&&<p role="alert">{error}</p>}
  </form>
}
export function PublicReviews({id}){
  const [data,setData]=useState(null)
  useEffect(()=>{
    let active=true
    axios.get(api+'/reviews/'+id).then(r=>{if(active)setData(r.data)}).catch(()=>{if(active)setData(false)})
    return ()=>{active=false}
  },[id])
  if(!data)return <p>{data===false?'Reviews unavailable':'Loading reviews…'}</p>
  return <section className="my-4 text-break"><h5>Reviews {data.length>0&&'· '+(data.reduce((a,r)=>a+r.rating,0)/data.length).toFixed(1)+' / 5'}</h5>
    {!data.length&&<p>No reviews yet.</p>}
    {data.map(r=><article key={r._id}><strong>{r.author} · {'★'.repeat(r.rating)}</strong><p>{r.comment}</p></article>)}
  </section>
}
