export function distanceKm(origin,coordinates){
  if(!origin||typeof coordinates!=='string')return null
  const values=coordinates.split(',')
  if(values.length!==2||values.some(s=>!s.trim()||!Number.isFinite(Number(s))))return null
  const [lat,lon]=values.map(Number)
  if(Math.abs(lat)>90||Math.abs(lon)>180)return null
  const rad=Math.PI/180
  const h=Math.sin((lat-origin[0])*rad/2)**2+
    Math.cos(origin[0]*rad)*Math.cos(lat*rad)*Math.sin((lon-origin[1])*rad/2)**2
  return 12742*Math.asin(Math.sqrt(Math.min(1,h)))
}
export function nearest(rows,origin){
  if(!origin)return rows
  return rows.map(row=>({...row,km:distanceKm(origin,row.coordinates)}))
    .sort((a,b)=>(a.km??Infinity)-(b.km??Infinity))
}
