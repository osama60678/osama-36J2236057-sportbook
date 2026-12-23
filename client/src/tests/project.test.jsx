// @vitest-environment jsdom
import {it,expect,vi,afterEach} from 'vitest'
import {render,screen,fireEvent,cleanup} from '@testing-library/react'
import {Provider} from 'react-redux'
import {MemoryRouter,Routes,Route} from 'react-router-dom'
import Booking from '../components/Booking'
import {configureStore} from '@reduxjs/toolkit'
import axios from 'axios'
import Facilities from '../components/Facilities'
import Login from '../components/Login'
import user from '../features/UserSlice'
import facility from '../features/FacilitySlice'
import booking from '../features/BookingSlice'

const places=[
  {_id:'1',facilityName:'Central Pitch',sportType:'Football',wilayat:'Seeb',price:15,capacity:10,openingTime:'08:00',closingTime:'13:00',coordinates:'23,59'},
  {_id:'2',facilityName:'Tennis Park',sportType:'Tennis',wilayat:'Bawshar',coordinates:'23,58'},
  {_id:'3',facilityName:'North Pool',sportType:'Swimming',wilayat:'Seeb'}
]
function mount(element){
  const store=configureStore({reducer:{user,facility,booking}})
  store.dispatch({type:'user/login/fulfilled',payload:{user:{email:'test@example.test',role:'user'}}})
  vi.spyOn(axios,'get').mockImplementation(async url=>({data:url.includes('getBookings')?
    {bookings:[{facilityId:'1',bookingDate:'2099-08-10',startTime:'09:00',duration:1,status:'Blocked'}]}:
    {facilities:places}}))
  render(<Provider store={store}><MemoryRouter initialEntries={['/booking/1']}>{element}</MemoryRouter></Provider>)
}
afterEach(()=>{cleanup();vi.restoreAllMocks();vi.unstubAllGlobals()})
it('prevents overlapping an admin block and recalculates a two-hour total',async()=>{
  mount(<Routes><Route path="/booking/:id" element={<Booking/>}/></Routes>)
  await screen.findByText('Available Time')
  fireEvent.change(document.querySelector('[name=bookingDate]'),{target:{value:'2099-08-10'}})
  const eight=await screen.findByRole('button',{name:'08:00'})
  expect(eight.disabled).toBe(false)
  expect(screen.getByRole('button',{name:'09:00'}).disabled).toBe(true)
  fireEvent.change(document.querySelector('[name=duration]'),{target:{value:'2'}})
  await screen.findByText('30 OMR')
  expect(screen.getByRole('button',{name:'08:00'}).disabled).toBe(true)
  expect(screen.getByRole('button',{name:'10:00'}).disabled).toBe(false)
})
it('rejects invalid credentials and displays the API message',async()=>{
  vi.spyOn(axios,'post').mockResolvedValue({data:{message:'Invalid Credentials'}})
  mount(<Login/>)
  fireEvent.change(screen.getByPlaceholderText('Enter your email'),{target:{value:'user@example.test'}})
  fireEvent.change(screen.getByPlaceholderText('Enter password'),{target:{value:'incorrect123'}})
  fireEvent.click(screen.getByRole('button',{name:'Login'}))
  expect(await screen.findByText('Invalid Credentials')).toBeTruthy()
})
it('finds facilities by wilayat without case sensitivity',async()=>{
  mount(<Facilities/>)
  await screen.findByText('Tennis Park')
  fireEvent.change(screen.getByPlaceholderText('Search facilities...'),{target:{value:' SeEB '}})
  fireEvent.click(screen.getByText('Search'))
  expect(screen.queryByText('Tennis Park')).toBeNull()
  expect(screen.getByText('2 Facilities Found')).toBeTruthy()
})
it('applies a sport filter and restores all rows on clear',async()=>{
  mount(<Facilities/>)
  await screen.findByText('North Pool')
  fireEvent.click(screen.getByRole('radio',{name:'Tennis'}))
  fireEvent.click(screen.getByText('Apply Filters'))
  expect(screen.queryByText('North Pool')).toBeNull()
  expect(screen.getByText('Tennis Park')).toBeTruthy()
  fireEvent.click(screen.getByText('Clear All'))
  expect(screen.getByText('North Pool')).toBeTruthy()
})
it('orders real coordinate fields by distance and keeps missing coordinates last',async()=>{
  vi.stubGlobal('navigator',{geolocation:{getCurrentPosition:ok=>ok({coords:{latitude:23,longitude:58}})}})
  mount(<Facilities/>)
  await screen.findByText('North Pool')
  fireEvent.click(screen.getByText('Use my location'))
  expect(screen.getAllByRole('heading',{level:5}).map(x=>x.textContent).slice(-3)).toEqual(['Tennis Park','Central Pitch','North Pool'])
  expect(screen.getByText('0.0 km away')).toBeTruthy()
  expect(screen.getByText('Location unavailable')).toBeTruthy()
})
it('keeps the catalogue accessible when location is denied',async()=>{
  vi.stubGlobal('navigator',{geolocation:{getCurrentPosition:(_,fail)=>fail({code:1})}})
  mount(<Facilities/>)
  await screen.findByText('North Pool')
  fireEvent.click(screen.getByText('Use my location'))
  expect(screen.getByRole('alert').textContent).toContain('denied')
  expect(screen.getByText('3 Facilities Found')).toBeTruthy()
})
it('shows an empty result instead of unrelated facilities',async()=>{
  mount(<Facilities/>)
  await screen.findByText('North Pool')
  fireEvent.change(screen.getByPlaceholderText('Search facilities...'),{target:{value:'no such arena'}})
  fireEvent.click(screen.getByText('Search'))
  expect(screen.getByText('No facilities found.')).toBeTruthy()
})
