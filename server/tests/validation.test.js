import test from 'node:test'
import assert from 'node:assert/strict'
import {validateRegistration,validateBooking,validateFacility} from '../validation.js'
const result=(fn,body)=>fn({body},{status:code=>({json:()=>code})},()=>200)
test('registration checks email, phone, strength and confirmation before insertion',()=>{
  const valid={email:'a@example.test',uname:'Ali',phone:'91234567',password:'Pass1234',cpassword:'Pass1234'}
  assert.equal(result(validateRegistration,valid),200)
  for(const b of [{phone:'|1234567'},{email:'bad'},{uname:' '},{password:'weak'},{cpassword:'typo'}])assert.equal(result(validateRegistration,{...valid,...b}),400)
})
test('booking accepts one to four hours and whole players only',()=>{
  for(const d of [0,1.1,5])assert.equal(result(validateBooking,{duration:d,numberOfPlayers:2}),400)
  assert.equal(result(validateBooking,{duration:1,numberOfPlayers:1.2}),400)
  assert.equal(result(validateBooking,{duration:4,numberOfPlayers:10}),200)
})
test('facility enforces capacity, precision and coordinate ranges',()=>{
  const valid={facilityName:'Pitch',sportType:'Football',address:'Seeb',description:'Grass',wilayat:'Seeb',price:10,capacity:10,coordinates:'23,58'}
  assert.equal(result(validateFacility,valid),200)
  for(const b of [{capacity:101},{price:-1},{price:0.0001},{coordinates:'91,0'},{coordinates:'0,190'}])assert.equal(result(validateFacility,{...valid,...b}),400)
})
