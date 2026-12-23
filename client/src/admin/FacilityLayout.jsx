import {Link} from 'react-router-dom'
import {useDispatch} from 'react-redux'
import {resetStatus} from '../features/UserSlice'
import './admin.css'
import './facilities.css'
import logo from './images/b1d5bef4325ae06e.svg'
import home from './images/d2a1e08b56dc1a7d.svg'
import building from './images/f284811fcb4fc5d8.svg'
import clipboard from './images/4a90eb0c8b3d06f9.svg'
import clock from './images/a01dfa4f9aa32efd.svg'
import users from './images/b8148f535ff88ddf.svg'
import star from './images/f880815e0680acea.svg'

const links=[['Dashboard','/admin/dashboard',home],['Facilities','/admin',building],['Bookings','/admin/bookings',clipboard],['Time Slots','/admin/timeslots',clock],['Users','/admin/users',users],['Reviews','/admin/reviews',star]]
export default function FacilityLayout({title,subtitle,children}){
  const dispatch=useDispatch()
  return <div className="sportAdmin sb0 facilityShell">
    <header className="sb1">
      <div className="sb2"><img src={logo} alt=""/><p className="sb5">SportBook</p></div>
      <nav className="sb6">{links.filter(([label])=>label!=='Time Slots').map(([label,url])=><p className={url==='/admin'?'sb7':'sb8'} key={url}><Link to={url}>{label}</Link></p>)}</nav>
      <div className="sb9"><p className="sb10">Ⓐ Admin ⌄</p></div>
    </header>
    <div className="sb11">
      <nav className="sb12" aria-label="Admin sidebar">
        {links.map(([label,url,icon])=><Link key={url} to={url} className={url==='/admin'?'sb13':'sb16'} aria-current={url==='/admin'?'page':undefined}>
          <img src={icon} alt=""/><span className="sb17">{label}</span>
        </Link>)}
        <p className="sb18">Administrator access only</p>
        <p className="sb18"><button onClick={()=>dispatch(resetStatus())}>Sign out</button></p>
      </nav>
      <main className="sb19 fm">
        <header><h1>{title}</h1><p>{subtitle}</p></header>
        {children}
      </main>
    </div>
  </div>
}
