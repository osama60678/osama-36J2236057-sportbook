import About from './components/About'
import 'bootstrap/dist/css/bootstrap.min.css';
import Login from './components/Login'
import Home from './components/Home'
import Registration from './components/Registration'
import Admin from './components/Admin'
import AddFacility from './components/AddFacility'
import Facilities from './components/Facilities'
import FacilityDetails from './components/FacilityDetails'
import Booking from './components/Booking'
import MyBookings from './components/MyBookings'
import ForgotPassword from './components/ForgotPassword'
import EditProfile from './components/EditProfile'
import {BrowserRouter,Routes,Route,Navigate} from 'react-router-dom'
import {useSelector} from 'react-redux'
import DashboardScreen from './admin/Dashboard'
import TimeSlotsScreen from './admin/TimeSlots'
import UsersScreen from './admin/Users'
import BookingsScreen from './admin/Bookings'
import ReviewsScreen from './admin/Reviews'

function App(){
    const {email,role}=useSelector((state)=>state.user.user);
    return(
        <BrowserRouter>
            <Routes>
                <Route path="/about" element={<About/>}/>
                <Route path="/admin/dashboard" element={email&&role==="admin"?<DashboardScreen/>:<Navigate to="/" replace/>}/>
                <Route path="/admin/login" element={<Navigate to="/" replace/>}/>
                <Route path="/admin/timeslots" element={email&&role==="admin"?<TimeSlotsScreen/>:<Navigate to="/" replace/>}/>
                <Route path="/admin/users" element={email&&role==="admin"?<UsersScreen/>:<Navigate to="/" replace/>}/>
                <Route path="/admin/bookings" element={email&&role==="admin"?<BookingsScreen/>:<Navigate to="/" replace/>}/>
                <Route path="/admin/reviews" element={email&&role==="admin"?<ReviewsScreen/>:<Navigate to="/" replace/>}/>
                <Route path="/" element={email?<Navigate to={role==="admin"?"/admin/dashboard":"/home"} replace/>:<Login/>}/>
                <Route path="/home" element={email?<Home/>:<Navigate to="/" replace/>}/>
                <Route path="/register" element={<Registration/>}/>
                <Route path="/forgotpassword" element={<ForgotPassword/>}/>
                <Route path="/admin" element={email&&role==="admin"?<Admin/>:<Navigate to="/" replace/>}/>
                <Route path="/addfacility" element={email&&role==="admin"?<AddFacility/>:<Navigate to="/" replace/>}/>
                <Route path="/editfacility/:id" element={email&&role==="admin"?<AddFacility/>:<Navigate to="/" replace/>}/>
                <Route path="/facilities" element={email?<Facilities/>:<Navigate to="/" replace/>}/>
                <Route path="/facilitydetails/:id" element={email?<FacilityDetails/>:<Navigate to="/" replace/>}/>
                <Route path="/booking/:id" element={email?<Booking/>:<Navigate to="/" replace/>}/>
                <Route path="/mybookings" element={email?<MyBookings/>:<Navigate to="/" replace/>}/>
                <Route path="/editprofile" element={email?<EditProfile/>:<Navigate to="/" replace/>}/>
                <Route path="*" element={<Navigate to="/" replace/>}/>
            </Routes>
        </BrowserRouter>
    )
}
export default App
