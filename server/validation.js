function invalid(res,message){
  return res.status(400).json({message})
}
export function validateRegistration(req,res,next){
  const {uname,email,password,cpassword,phone,profile}=req.body??{}
  if(typeof uname!=='string'||uname.trim().length<3||uname.length>100)return invalid(res,'Enter a name with 3 to 100 characters')
  if(typeof email!=='string'||email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return invalid(res,'Invalid email')
  if(typeof phone!=='string'||!/^[79]\d{7}$/.test(phone))return invalid(res,'Invalid Oman mobile number')
  if(typeof password!=='string'||password.length<8||Buffer.byteLength(password)>72||!/[A-Z]/.test(password)||!/\d/.test(password))
    return invalid(res,'Use 8 or more characters, including a capital and a number (maximum 72 bytes)')
  if(password!==cpassword)return invalid(res,'Passwords must match')
  if(profile!==undefined&&typeof profile!=='string')return invalid(res,'Invalid profile')
  req.body.uname=uname.trim()
  return next()
}

export function validateFacility(req,res,next){
  const b=req.body??{}
  for(const key of ['facilityName','sportType','address','description','wilayat']){
    if(typeof b[key]!=='string'||!b[key].trim()||b[key].length>2000)return invalid(res,'Invalid '+key)
    b[key]=b[key].trim()
  }
  if(b.facilityName.length<3)return invalid(res,'Facility name must have at least three characters')
  if(!Number.isInteger(+b.capacity)||b.capacity<2||b.capacity>100)return invalid(res,'Capacity must be 2 to 100')
  if(!/^\d+(\.\d{1,3})?$/.test(String(b.price))||!Number.isFinite(+b.price)||+b.price<=0)return invalid(res,'Invalid OMR rate')
  if(b.coordinates){
    if(typeof b.coordinates!=='string'||!/^[-+]?\d+(\.\d+)?\s*,\s*[-+]?\d+(\.\d+)?$/.test(b.coordinates.trim()))return invalid(res,'Enter latitude, longitude')
    const [lat,lon]=b.coordinates.split(',').map(Number)
    if(Math.abs(lat)>90||Math.abs(lon)>180)return invalid(res,'Coordinates out of range')
  }
  if(req.method==='PUT'&&!/^[0-9a-f]{24}$/i.test(b._id))return invalid(res,'Invalid facility ID')
  return next()
}
export function validateBooking(req,res,next){
  const {duration,numberOfPlayers}=req.body??{}
  if(!/^[1-4]$/.test(String(duration))||!/^[1-9]\d*$/.test(String(numberOfPlayers)))return invalid(res,'Use 1 to 4 hours and a positive player count')
  return next()
}

