import mongoose from 'mongoose'

// Check the target before importing the application or opening any connection.
let valid = false
try {
  const target = new URL(process.env.MONGODB_URI)
  valid = target.protocol === 'mongodb+srv:' && target.pathname === '/SportDB'
} catch {
  // A URL parse error may contain the credentials. Never print it.
}
if (!valid || process.env.SPORT_TEST_URI || process.env.DEMO_SEED === 'true') {
  console.error('Docker requires an Atlas MONGODB_URI for /SportDB with test and demo settings disabled.')
  process.exit(1)
}
mongoose.set('autoCreate', false)
mongoose.set('autoIndex', false)
await import('./index.js')
