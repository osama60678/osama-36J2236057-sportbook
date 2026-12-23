import {Button,Col,Container,Row,Spinner,Alert,FormGroup,Label} from 'reactstrap';
import {Formik,Form,Field,ErrorMessage} from 'formik';
import {useEffect} from 'react';
import {useSelector,useDispatch} from 'react-redux';
import {useNavigate,Link,useParams} from 'react-router-dom';
import {getFacilities} from '../features/FacilitySlice';
import {getBookings,saveBooking,resetBookingStatus} from '../features/BookingSlice';
import {BookingValidation} from '../validations/BookingValidation';
import {resetStatus} from '../features/UserSlice';

const Booking=()=>{
    const {id}=useParams();
    const email=useSelector((state)=>state.user.user.email);
    const {facilities}=useSelector((state)=>state.facility);
    const {bookings,isLoading,isSaving,isSucess,isError,message}=useSelector((state)=>state.booking);
    const facility=facilities.find((f)=>f._id===id);
    const dispatch=useDispatch();
    const navigate=useNavigate();

    useEffect(()=>{
        if(!email){
            navigate("/");
        }
        else{
            dispatch(resetBookingStatus());
            dispatch(getFacilities());
            dispatch(getBookings(id));
        }
    },[email,id,dispatch]);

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

    const getTimes=()=>{
        const times=[];
        const opening=timeToMinutes(facility.openingTime);
        let closing=timeToMinutes(facility.closingTime);

        if(closing<opening){
            closing=closing+1440;
        }

        for(let time=opening;time<closing;time+=60){
            if(time>=1440){
                times.push(minutesToTime(time));
            }
        }

        for(let time=opening;time<closing&&time<1440;time+=60){
            times.push(minutesToTime(time));
        }

        return times;
    }

    const isBooked=(time,date,duration)=>{
        let start=timeToMinutes(time);
        const opening=timeToMinutes(facility.openingTime);
        let closing=timeToMinutes(facility.closingTime);

        if(closing<opening){
            closing=closing+1440;
            if(start<opening){
                start=start+1440;
            }
        }

        const end=start+Number(duration)*60;

        if(!(start>=opening&&end<=closing)){
            return true;
        }

        const bookingStart=new Date(date+"T"+time+":00+04:00").getTime();
        const bookingEnd=bookingStart+Number(duration)*60*60000;

        if(!(bookingStart>=new Date().getTime())){
            return true;
        }

        for(const booking of bookings){
            if(booking.status==="Cancelled") continue;
            if(booking.facilityId===id){
                const bookedStart=new Date(booking.bookingDate+"T"+booking.startTime+":00+04:00").getTime();
                const bookedEnd=bookedStart+booking.duration*60*60000;

                if(bookingStart<bookedEnd&&bookingEnd>bookedStart){
                    return true;
                }
            }
        }
        return false;
    }

    const handleBooking=async(values,{resetForm})=>{
        dispatch(resetBookingStatus());
        const result=await dispatch(saveBooking({...values,facilityId:id,email:email}));

        if(saveBooking.fulfilled.match(result)){
            resetForm();
            navigate("/mybookings");
        }
    }

    if(!facility){
        return(
            <Container className='mt-4'>
                {isError?<Alert color="danger">{message}</Alert>:<Spinner/>}
                <Link to="/facilities" className='ms-3'>Back to Facilities</Link>
            </Container>
        )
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
                        <Link to="/facilities" className='text-success text-decoration-none'>Facilities</Link>
                        <Link to="/mybookings" className='text-white text-decoration-none'>My Bookings</Link>
                        <Link to="/about" className='text-white text-decoration-none'>About</Link>
                        <Link to="/editprofile" className='text-white text-decoration-none'>Profile</Link>
                    </Col>
                    <Col md='2' className='text-end'>
                        <Button color="danger" onClick={handleLogout}>Logout</Button>
                    </Col>
                </Row>
            </div>

            <Container className='py-4'>
                <Link to={`/facilitydetails/${id}`} className='text-muted text-decoration-none'>← Back to Facility Details</Link>
                <h2 className='fw-bold mt-3'>Book a Facility</h2>
                <p className='text-muted'>Choose your preferred date and time</p>

                <div className='bg-white border rounded p-3 mb-4'>
                    <Row className='align-items-center'>
                        <Col md='3'>
                            <img src={facility.image} alt={facility.facilityName} className='w-100 rounded' style={{height:'140px',objectFit:'cover'}}/>
                        </Col>
                        <Col md='9'>
                            <h4>{facility.facilityName}</h4>
                            <p className='text-muted mb-2'>{facility.wilayat} | {facility.address}</p>
                            <p className='mb-2'>{facility.sportType}</p>
                            <h5 className='text-success'>{facility.price} OMR / Hour</h5>
                        </Col>
                    </Row>
                </div>

                {isError&&<Alert color="danger">{message}</Alert>}
                {isSucess&&<Alert color="success">{message}</Alert>}

                <Formik initialValues={{bookingDate:"",startTime:"",duration:1,numberOfPlayers:1}} validationSchema={BookingValidation} onSubmit={handleBooking}>
                    {({values,setFieldValue})=>(
                        <Form>
                            <Row>
                                <Col md='8'>
                                    <div className='bg-white border rounded p-4 mb-4'>
                                        <h5 className='fw-bold mb-4'>Booking Details</h5>
                                        <Row>
                                            <Col md='6'>
                                                <FormGroup>
                                                    <Label>Select Date</Label>
                                                    <Field type="date" name="bookingDate" className='form-control' onChange={(e)=>{
                                                        setFieldValue("bookingDate",e.target.value);
                                                        setFieldValue("startTime","");
                                                    }}/>
                                                    <ErrorMessage name="bookingDate" component="div" className='text-danger'/>
                                                </FormGroup>
                                            </Col>
                                            <Col md='6'>
                                                <FormGroup>
                                                    <Label>Duration</Label>
                                                    <Field as="select" name="duration" className='form-select' onChange={(e)=>{
                                                        setFieldValue("duration",Number(e.target.value));
                                                        setFieldValue("startTime","");
                                                    }}>
                                                        <option value="1">1 Hour</option>
                                                        <option value="2">2 Hours</option>
                                                        <option value="3">3 Hours</option>
                                                        <option value="4">4 Hours</option>
                                                    </Field>
                                                    <ErrorMessage name="duration" component="div" className='text-danger'/>
                                                </FormGroup>
                                            </Col>
                                        </Row>

                                        <h6 className='fw-bold mt-3'>Available Time</h6>

                                        {!values.bookingDate&&(
                                            <p className='text-muted'>Please select a date first.</p>
                                        )}

                                        {isLoading&&<Spinner/>}

                                        {values.bookingDate&&!isLoading&&(
                                            <Row>
                                                {getTimes().map((time)=>{
                                                    const booked=isBooked(time,values.bookingDate,values.duration);
                                                    return(
                                                        <Col md='3' xs='6' className='mb-2' key={time}>
                                                            <Button type="button" color={booked?"secondary":"success"} outline={values.startTime!==time} title={booked?"Booked, blocked or unavailable":"Available"} disabled={booked} className='w-100' onClick={()=>setFieldValue("startTime",time)}>
                                                                {time}
                                                            </Button>
                                                        </Col>
                                                    )
                                                })}
                                            </Row>
                                        )}

                                        <ErrorMessage name="startTime" component="div" className='text-danger'/>

                                        <div className='d-flex gap-3 mt-2 mb-4'>
                                            <span className='text-success'>● Available</span>
                                            <span className='text-secondary'>● Unavailable</span>
                                        </div>

                                        <FormGroup>
                                            <Label>Number of Players</Label>
                                            <Field type="number" name="numberOfPlayers" min="1" max={facility.capacity} className='form-control'/>
                                            <small className='text-muted'>Maximum {facility.capacity} Players</small>
                                            <ErrorMessage name="numberOfPlayers" component="div" className='text-danger'/>
                                        </FormGroup>

                                        <h6 className='fw-bold mt-4'>Payment Method</h6>
                                        <div className='border border-success rounded p-3'>
                                            <h6 className='text-success mb-1'>Cash on Arrival</h6>
                                            <small className='text-muted'>Pay at the facility</small>
                                        </div>
                                    </div>
                                </Col>

                                <Col md='4'>
                                    <div className='bg-white border rounded p-4'>
                                        <h5 className='fw-bold'>Booking Summary</h5>
                                        <hr/>

                                        <p className='text-muted mb-1'>Facility</p>
                                        <p className='fw-bold'>{facility.facilityName}</p>

                                        <p className='text-muted mb-1'>Booking Date</p>
                                        <p>{values.bookingDate||"Not selected"}</p>

                                        <p className='text-muted mb-1'>Start Time</p>
                                        <p>{values.startTime||"Not selected"}</p>

                                        <p className='text-muted mb-1'>End Time</p>
                                        <p>
                                            {values.startTime?minutesToTime(timeToMinutes(values.startTime)+Number(values.duration)*60):"Not selected"}
                                            {values.startTime&&timeToMinutes(values.startTime)+Number(values.duration)*60>=1440?" (Next Day)":""}
                                        </p>

                                        <div className='d-flex justify-content-between'>
                                            <p>Duration</p>
                                            <p>{values.duration} Hour(s)</p>
                                        </div>

                                        <div className='d-flex justify-content-between'>
                                            <p>Players</p>
                                            <p>{values.numberOfPlayers}</p>
                                        </div>

                                        <div className='d-flex justify-content-between'>
                                            <p>Price per Hour</p>
                                            <p>{facility.price} OMR</p>
                                        </div>

                                        <hr/>

                                        <div className='d-flex justify-content-between'>
                                            <h5>Total Price</h5>
                                            <h5 className='text-success fw-bold'>{facility.price*values.duration} OMR</h5>
                                        </div>

                                        <Button type="submit" color="success" className='w-100 mt-3' disabled={isSaving||isLoading||!values.bookingDate||!values.startTime||isBooked(values.startTime,values.bookingDate,values.duration)}>
                                            {isSaving?<Spinner size="sm"/>:"Confirm Booking"}
                                        </Button>
                                    </div>
                                </Col>
                            </Row>
                        </Form>
                    )}
                </Formik>
            </Container>

            <div className='border-top p-3 text-center text-muted'>
                © 2026 SportBook - Oman | About the Developers | Help | Privacy
            </div>
        </div>
    )
}
export default Booking;