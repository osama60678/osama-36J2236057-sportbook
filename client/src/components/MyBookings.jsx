import {ReviewForm} from '../admin/PlayerReviews';
import {Button,Col,Container,Row,Spinner,Alert} from 'reactstrap';
import {useEffect,useState} from 'react';
import {useSelector,useDispatch} from 'react-redux';
import {Link,useNavigate} from 'react-router-dom';
import {getFacilities} from '../features/FacilitySlice';
import {getMyBookings,cancelBooking,resetBookingStatus} from '../features/BookingSlice';
import {resetStatus} from '../features/UserSlice';

const MyBookings=()=>{
    const email=useSelector((state)=>state.user.user.email);
    const {facilities}=useSelector((state)=>state.facility);
    const {myBookings,isLoading,isSaving,isSucess,isError,message}=useSelector((state)=>state.booking);
    const [tab,setTab]=useState("Upcoming");
    const dispatch=useDispatch();
    const navigate=useNavigate();

    useEffect(()=>{
        if(!email){
            navigate("/");
        }
        else{
            dispatch(resetBookingStatus());
            dispatch(getFacilities());
            dispatch(getMyBookings(email));
        }
    },[email,dispatch]);

    const handleLogout=()=>{
        dispatch(resetStatus());
        navigate("/",{replace:true});
    }

    const timeToMinutes=(time)=>{
        const parts=time.split(":");
        return Number(parts[0])*60+Number(parts[1]);
    }

    const minutesToTime=(minutes)=>{
        minutes=minutes%1440;
        const hours=Math.floor(minutes/60);
        const mins=minutes%60;
        return String(hours).padStart(2,"0")+":"+String(mins).padStart(2,"0");
    }

    const getBookingStart=(booking)=>{
        return new Date(booking.bookingDate+"T"+booking.startTime+":00+04:00").getTime();
    }

    const getBookingEnd=(booking)=>{
        return getBookingStart(booking)+booking.duration*60*60000;
    }

    const upcoming=myBookings.filter((booking)=>booking.status!=="Cancelled"&&getBookingEnd(booking)>new Date().getTime());

    const past=myBookings.filter((booking)=>booking.status!=="Cancelled"&&getBookingEnd(booking)<=new Date().getTime());

    const cancelled=myBookings.filter((booking)=>booking.status==="Cancelled");

    const filteredBookings=tab==="Upcoming"?upcoming:tab==="Past"?past:cancelled;

    const handleCancel=(id)=>{
        if(window.confirm("Are you sure you want to cancel this booking?")){
            dispatch(cancelBooking({_id:id,email:email}));
        }
    }

    return(
        <div className='min-vh-100' style={{backgroundColor:'#f5f6f8'}}>
            <div style={{backgroundColor:'#061e30',padding:'15px 30px'}}>
                <Row className='align-items-center'>
                    <Col md='2'>
                        <h5 className='text-white'>SportBook</h5>
                    </Col>
                    <Col md='8' className='d-flex gap-4'>
                        <Link to="/home" className='text-white text-decoration-none'>Home</Link>
                        <Link to="/facilities" className='text-white text-decoration-none'>Facilities</Link>
                        <Link to="/mybookings" className='text-success text-decoration-none'>My Bookings</Link>
                        <Link to="/about" className='text-white text-decoration-none'>About</Link>
                        <Link to="/editprofile" className='text-white text-decoration-none'>Profile</Link>
                    </Col>
                    <Col md='2' className='text-end'>
                        <Button color="danger" onClick={handleLogout}>Logout</Button>
                    </Col>
                </Row>
            </div>

            <Container className='py-4'>
                <h2 className='fw-bold'>My Bookings</h2>
                <p className='text-muted'>View and manage your sports facility bookings.</p>

                <div className='bg-white border rounded p-3 mb-4 d-flex gap-3'>
                    <Button color={tab==="Upcoming"?"success":"light"} onClick={()=>setTab("Upcoming")}>
                        Upcoming ({upcoming.length})
                    </Button>
                    <Button color={tab==="Past"?"success":"light"} onClick={()=>setTab("Past")}>
                        Past ({past.length})
                    </Button>
                    <Button color={tab==="Cancelled"?"success":"light"} onClick={()=>setTab("Cancelled")}>
                        Cancelled ({cancelled.length})
                    </Button>
                </div>

                {isError&&<Alert color="danger">{message}</Alert>}
                {isSucess&&<Alert color="success">{message}</Alert>}
                {isLoading&&<Spinner/>}

                {!isLoading&&filteredBookings.length===0&&(
                    <div className='bg-white border rounded p-5 text-center'>
                        <h5>No {tab} Bookings</h5>
                        <p className='text-muted'>You have no bookings in this section.</p>
                        <Link to="/facilities" className='btn btn-success'>Browse Facilities</Link>
                    </div>
                )}

                {!isLoading&&filteredBookings.map((booking)=>{
                    const facility=facilities.find((f)=>f._id===booking.facilityId);
                    const end=timeToMinutes(booking.startTime)+booking.duration*60;

                    return(
                        <div key={booking._id} className='bg-white border rounded p-3 mb-3'>
                            <Row className='align-items-center'>
                                <Col md='3'>
                                    {facility&&(
                                        <img src={facility.image} alt={facility.facilityName} className='w-100 rounded' style={{height:'190px',objectFit:'cover'}}/>
                                    )}
                                </Col>

                                <Col md='6'>
                                    <h5 className='fw-bold'>
                                        {facility?facility.facilityName:"Facility unavailable"}
                                    </h5>

                                    {facility&&(
                                        <p className='text-muted'>
                                            {facility.sportType} | {facility.wilayat}
                                        </p>
                                    )}

                                    <Row>
                                        <Col md='6'>
                                            <p className='mb-1'><b>Date:</b> {booking.bookingDate}</p>
                                            <p className='mb-1'><b>Time:</b> {booking.startTime} - {minutesToTime(end)} {end>=1440?"(Next Day)":""}</p>
                                            <p className='mb-1'><b>Duration:</b> {booking.duration} Hour(s)</p>
                                        </Col>
                                        <Col md='6'>
                                            <p className='mb-1'><b>Players:</b> {booking.numberOfPlayers}</p>
                                            <p className='mb-1'><b>Payment:</b> {booking.paymentMethod}</p>
                                        </Col>
                                    </Row>
                                </Col>

                                <Col md='3' className='text-end'>
                                    <span className={booking.status==="Cancelled"?"badge bg-danger":tab==="Past"?"badge bg-secondary":"badge bg-success"}>
                                        {booking.status}
                                    </span>

                                    <p className='text-muted mt-3 mb-1'>Total Price</p>
                                    <h5 className='text-success fw-bold'>{booking.totalPrice} OMR</h5>
                                    {booking.cancellationReason && <p>{booking.cancellationReason}</p>}
                                    {tab==="Past" && ["Confirmed","Completed"].includes(booking.status) && <ReviewForm booking={booking}/> }

                                    {facility&&(
                                        <Link to={`/facilitydetails/${facility._id}`} className='btn btn-outline-success w-100 mb-2'>
                                            Details
                                        </Link>
                                    )}

                                    {tab==="Upcoming"&&getBookingStart(booking)>new Date().getTime()&&(
                                        <Button color="danger" outline className='w-100' disabled={isSaving} onClick={()=>handleCancel(booking._id)}>
                                            Cancel Booking
                                        </Button>
                                    )}
                                </Col>
                            </Row>
                        </div>
                    )
                })}
            </Container>

            <div className='border-top p-3 text-center text-muted'>
                © 2026 SportBook - Oman | About the Developers | Help | Privacy
            </div>
        </div>
    )
}
export default MyBookings;