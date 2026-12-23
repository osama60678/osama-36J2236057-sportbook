import express from 'express'
import mongoose from 'mongoose'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import {existsSync} from 'node:fs'
import {seedDemo} from './demo.js'

export async function start(api,port){
  const uri=process.env.SPORT_TEST_URI||process.env.MONGODB_URI
  if(!uri)throw new Error('Set MONGODB_URI')
  const demo=process.env.DEMO_SEED==='true'
  if(demo && !/^mongodb(?:\+srv)?:\/\/[^/]+\/sportbook_demo(?:\?|$)/i.test(uri))throw new Error('Invalid demo database')
  await mongoose.connect(uri,{serverSelectionTimeoutMS:15000})
  if(demo)await seedDemo()
  const host=express()
  host.disable('x-powered-by')
  host.get('/api/health',(_,res)=>res.status(mongoose.connection.readyState===1?200:503).json({ready:mongoose.connection.readyState===1}))
  host.use('/api',api)
  host.use('/api',(_,res)=>res.status(404).json({message:'Unknown API path'}))
  const dist=fileURLToPath(new URL('../client/dist/',import.meta.url))
  if(existsSync(join(dist,'index.html'))){
    host.use(express.static(dist))
    host.get('/{*path}',(_,res)=>res.sendFile(join(dist,'index.html')))
  }
  host.listen(port,process.env.HOST||'0.0.0.0',()=>console.log('Database connected.. Serving on port '+port))
}
