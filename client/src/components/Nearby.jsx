import {useRef,useState} from 'react'
import {Button} from 'reactstrap'

export function Nearby({onChange,enabled}){
  const [error,setError]=useState('')
  const [pending,setPending]=useState(false)
  const request=useRef(0)
  function locate(){
    setError('')
    if(!navigator.geolocation){
      setError('Location is unavailable. Use HTTPS or localhost.')
      return
    }
    const id=++request.current
    setPending(true)
    navigator.geolocation.getCurrentPosition(({coords})=>{
      if(request.current!==id)return
      setPending(false)
      onChange([coords.latitude,coords.longitude])
    },err=>{
      if(request.current!==id)return
      setPending(false)
      setError(err.code===1?'Location access denied. Allow location in your browser or search by name.':'Location unavailable. Try again outdoors or use search.')
    },{timeout:12000,maximumAge:60000,enableHighAccuracy:true})
  }
  return <div className="mb-3">
    <Button type="button" color="success" outline className="w-100" onClick={locate} disabled={pending}>
      {pending?'Locating…':enabled?'Refresh location':'Use my location'}
    </Button>
    {enabled&&<button type="button" className="btn btn-link text-success px-0" onClick={()=>{request.current++;setPending(false);onChange(null)}}>Clear location</button>}
    <small className="d-block text-muted mt-1">{enabled?'Nearest first · straight-line distance':'Distances are calculated on this device.'}</small>
    {error&&<small className="text-danger" role="alert">{error}</small>}
  </div>
}
