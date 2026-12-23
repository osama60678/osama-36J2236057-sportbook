import LiveAdmin from './LiveAdmin'
import {Link, useNavigate} from 'react-router-dom'
import {useDispatch} from 'react-redux'
import {resetStatus} from '../features/UserSlice'
import './admin.css'
import imgPersonStanding from './images/b1d5bef4325ae06e.svg'
import imgHouse from './images/d2a1e08b56dc1a7d.svg'
import imgBuilding2 from './images/451b4e75aff3160e.svg'
import imgClipboardList from './images/4a90eb0c8b3d06f9.svg'
import imgClock from './images/0b66df341c640f86.svg'
import imgUsers from './images/b8148f535ff88ddf.svg'
import imgStar from './images/f880815e0680acea.svg'


export default function TimeSlots() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  return (
    <div className="sportAdmin sb0" data-name="Availability & Time Slots · Desktop">
      <div className="sb1" data-name="Navigation">
        <div className="sb2" data-name="SportBook brand">
          <div className="sb3" data-name="person-standing">
            <img alt="" className="sb4" src={imgPersonStanding} />
          </div>
          <p className="sb5">
            SportBook
          </p>
        </div>
        <div className="sb84" data-name="Primary links">
          <p className="sb85"><Link to="/admin/dashboard">Dashboard</Link></p>
          <p className="sb85"><Link to="/admin">Facilities</Link></p>
          <p className="sb85"><Link to="/admin/bookings">Bookings</Link></p>
          <p className="sb85"><Link to="/admin/users">Users</Link></p>
          <p className="sb85"><Link to="/admin/reviews">Reviews</Link></p>
        </div>
        <div className="sb9" data-name="Account navigation">
          <p className="sb10">{`Ⓐ  Admin ⌄`}</p>
        </div>
      </div>
      <div className="sb11" data-name="Page layout">
        <div className="sb12" data-name="Admin sidebar">
          <div className="sb16" data-name="Admin destination">
            <div className="sb14" data-name="house">
              <img alt="" className="sb4" src={imgHouse} />
            </div>
            <p className="sb15"><Link to="/admin/dashboard">Dashboard</Link></p>
          </div>
          <div className="sb16" data-name="Admin destination">
            <div className="sb14" data-name="building-2">
              <img alt="" className="sb4" src={imgBuilding2} />
            </div>
            <p className="sb15"><Link to="/admin">Facilities</Link></p>
          </div>
          <div className="sb16" data-name="Admin destination">
            <div className="sb14" data-name="clipboard-list">
              <img alt="" className="sb4" src={imgClipboardList} />
            </div>
            <p className="sb15"><Link to="/admin/bookings">Bookings</Link></p>
          </div>
          <div className="sb13" data-name="Admin destination">
            <div className="sb14" data-name="clock">
              <img alt="" className="sb4" src={imgClock} />
            </div>
            <p className="sb15"><Link to="/admin/timeslots">Time Slots</Link></p>
          </div>
          <div className="sb16" data-name="Admin destination">
            <div className="sb14" data-name="users">
              <img alt="" className="sb4" src={imgUsers} />
            </div>
            <p className="sb15"><Link to="/admin/users">Users</Link></p>
          </div>
          <div className="sb16" data-name="Admin destination">
            <div className="sb14" data-name="star">
              <img alt="" className="sb4" src={imgStar} />
            </div>
            <p className="sb15"><Link to="/admin/reviews">Reviews</Link></p>
          </div>
          <p className="sb18">
            Administrator access only
          </p>
          <p className="sb18"><button onClick={()=>{dispatch(resetStatus()); navigate("/",{replace:true})}}>Sign out</button></p>
        </div>
        <LiveAdmin page="TimeSlots"/>
      </div>
    </div>
  )
}
