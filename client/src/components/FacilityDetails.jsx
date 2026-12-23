import {PublicReviews} from '../admin/PlayerReviews';
import {Button,Col,Container,Row,Spinner,Alert} from 'reactstrap';
import {useEffect} from 'react';
import {useSelector,useDispatch} from 'react-redux';
import {useNavigate,Link,useParams} from 'react-router-dom';
import {getFacilities,resetFacilityStatus} from '../features/FacilitySlice';
import {resetStatus} from '../features/UserSlice';

const FacilityDetails=()=>{
    const {id}=useParams();
    const email=useSelector((state)=>state.user.user.email);
    const {facilities,isLoading,isError,message}=useSelector((state)=>state.facility);
    const facility=facilities.find((f)=>f._id===id);
    const navigate=useNavigate();
    const dispatch=useDispatch();

    useEffect(()=>{
        if(!email){
            navigate("/");
        }
        else{
            dispatch(resetFacilityStatus());
            dispatch(getFacilities());
        }
    },[email,id,dispatch]);

    const handleLogout=()=>{
        dispatch(resetStatus());
        navigate("/",{replace:true});
    }

    if(!email){
        return null;
    }

    if(isLoading){
        return <Container className='mt-4'><Spinner/></Container>;
    }

    if(isError||!facility){
        return(
            <Container className='mt-4'>
                <Alert color="warning">{isError?message:"Facility not found"}</Alert>
                <Link to="/facilities">Back to Facilities</Link>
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
            <Container fluid className='p-4'>
                <Link to="/facilities" className='text-muted text-decoration-none'>
                    ← Back to Facilities
                </Link>
                <img src={facility.image} alt={facility.facilityName} className='w-100 rounded mt-3' style={{height:'400px',objectFit:'cover'}}/>
                <Row className='mt-4 mb-4'>
                    <Col md='9'>
                        <h2 className='fw-bold'>{facility.facilityName}</h2>
                        <p className='text-muted'>{facility.wilayat} | {facility.address}</p>
                        <span className='text-success bg-success-subtle rounded px-3 py-1'>
                            {facility.sportType}
                        </span>
                    </Col>
                    <Col md='3'>
                        <h3 className='fw-bold'>
                            {facility.price} <small>OMR / hour</small>
                        </h3>
                        <Link to={`/booking/${facility._id}`} className='btn btn-success mt-2 px-4'>
                            Book Now
                        </Link>
                    </Col>
                </Row>
                <Row>
                    <Col md='8'>
                        <div className='bg-white border rounded p-4 mb-3'>
                            <h5 className='fw-bold mb-3'>About</h5>
                            <p>{facility.description}</p>
                            <PublicReviews id={facility._id}/>
                        </div>
                        <div className='bg-white border rounded p-4 mb-3'>
                            <h5 className='fw-bold mb-3'>Opening Hours</h5>
                            <p>Opening Time: {facility.openingTime}</p>
                            <p>Closing Time: {facility.closingTime}</p>
                        </div>
                        <div className='bg-white border rounded p-4 mb-3'>
                            <h5 className='fw-bold mb-3'>Capacity</h5>
                            <p>{facility.capacity} Players</p>
                        </div>
                    </Col>
                    <Col md='4'>
                        <div className='bg-white border rounded p-4 mb-3'>
                            <h5 className='fw-bold mb-3'>Location</h5>
                            <p>Wilayat: {facility.wilayat}</p>
                            <p>Address: {facility.address}</p>
                            <a href={facility.locationUrl} target="_blank" rel="noreferrer" className='btn btn-success w-100'>
                                Get Directions
                            </a>
                        </div>
                    </Col>
                </Row>
            </Container>
            <div className='border-top p-3 text-center text-muted'>
                © 2026 SportBook - Oman | About the Developers | Help | Privacy
            </div>
        </div>
    )
}
export default FacilityDetails;