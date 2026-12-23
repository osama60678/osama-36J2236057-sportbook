import express from 'express'
import test from 'node:test'
import assert from 'node:assert/strict'
import User from '../models/Users.js'
import {installAdmin,issueSession} from '../admin.js'

test('a player cannot access administrator routes or book for another account under /api',async t=>{
  const app=express(),api=express()
  const actor={email:'player@example.test',id:'player',role:'user',password:'dummy'}
  t.mock.method(User,'findById',async()=>actor)
  let key
  issueSession(actor,{json:response=>{key=response.token}})
  api.use(express.json())
  installAdmin(api)
  api.get('/users',(_,res)=>res.sendStatus(200))
  api.post('/saveBooking',(_,res)=>res.sendStatus(200))
  app.use('/api',api)
  const server=app.listen(0,'127.0.0.1')
  await new Promise(resolve=>server.once('listening',resolve))
  t.after(()=>server.close())
  const url='http://127.0.0.1:'+server.address().port+'/api'
  const headers={Authorization:'Bearer '+key,'Content-Type':'application/json'}
  assert.equal((await fetch(url+'/users',{headers})).status,403)
  assert.equal((await fetch(url+'/users')).status,401)
  const book=email=>fetch(url+'/saveBooking',{method:'POST',headers,body:JSON.stringify({email})})
  assert.equal((await book('other@example.test')).status,403)
  assert.equal((await book(actor.email)).status,200)
})
