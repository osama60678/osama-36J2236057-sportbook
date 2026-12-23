import {Button,Col,Container,Input,Row,Spinner,Alert} from 'reactstrap';
import {useEffect,useState} from 'react';
import {useSelector,useDispatch} from 'react-redux';
import {useNavigate,Link} from 'react-router-dom';
import {getFacilities} from '../features/FacilitySlice';
import {resetStatus} from '../features/UserSlice';
import regImg from '../assets/Registeration.jpg';

const Home=()=>{
    const email=useSelector((state)=>state.user.user.email);
    const {facilities,isLoading,isError,message}=useSelector((state)=>state.facility);
    const navigate=useNavigate();
    const dispatch=useDispatch();
    const [search,setSearch]=useState("");
    const [searchValue,setSearchValue]=useState("");

    useEffect(()=>{
        if(!email){
            navigate("/");
        }
        else{
            dispatch(getFacilities());
        }
    },[email,dispatch]);

    const handleLogout=()=>{
        dispatch(resetStatus());
        navigate("/",{replace:true});
    }

    const handleSearch=()=>{
        setSearchValue(search.trim().toLowerCase());
    }

    const filteredFacilities=facilities.filter((facility)=>
        facility.facilityName.toLowerCase().includes(searchValue)||
        facility.sportType.toLowerCase().includes(searchValue)||
        facility.wilayat.toLowerCase().includes(searchValue)
    );

    return(
        <div style={{backgroundColor:'white'}}>
            <div style={{backgroundColor:'#061e30',padding:'15px 30px'}}>
                <Row className='align-items-center'>
                    <Col md='2'>
                        <h5 style={{color:'white'}}>SportBook</h5>
                    </Col>
                    <Col md='8' className='d-flex gap-4'>
                        <Link to="/home" className='text-success text-decoration-none'>Home</Link>
                        <Link to="/facilities" className='text-white text-decoration-none'>Facilities</Link>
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
                <div className='rounded p-5' style={{backgroundImage:`linear-gradient(rgba(0,0,0,0.5),rgba(0,0,0,0.5)),url(${regImg})`,backgroundSize:'cover',backgroundPosition:'center',minHeight:'350px'}}>
                    <Row>
                        <Col md='6'>
                            <h1 className='text-white fw-bold'>Find. Play. Book.</h1>
                            <h2 className='text-success fw-bold'>Sports Facilities in Oman</h2>
                            <p className='text-white mt-3 mb-4'>
                                Book football fields, padel courts, tennis courts and more near you. Easy, fast and reliable.
                            </p>
                            <div className='d-flex bg-white rounded p-2'>
                                <Input type="text" placeholder="Search by sport, location or facility name..." className='border-0' value={search} onChange={(e)=>setSearch(e.target.value)}/>
                                <Button color="success" onClick={handleSearch}>Search</Button>
                            </div>
                        </Col>
                    </Row>
                </div>
                <div className='d-flex justify-content-between align-items-center mt-4 mb-3'>
                    <h4>{searchValue?"Search Results":"Featured Facilities"}</h4>
                    <Link to="/facilities" className='text-success text-decoration-none'>View All →</Link>
                </div>
                {isError&&<Alert color="danger">{message}</Alert>}
                {isLoading&&<Spinner/>}
                {!isLoading&&!isError&&filteredFacilities.length===0&&(
                    <p className='text-center text-muted'>No facilities found.</p>
                )}
                <Row>
                    {filteredFacilities.map((facility)=>{
                        return(
                            <Col md='4' className='mb-4' key={facility._id}>
                                <div className='border rounded overflow-hidden bg-white'>
                                    <img src={facility.image} alt={facility.facilityName} className='w-100' style={{height:'200px',objectFit:'cover'}}/>
                                    <div className='p-3'>
                                        <h5>{facility.facilityName}</h5>
                                        <p className='text-muted'>{facility.sportType} | {facility.wilayat}</p>
                                        <p>{facility.description}</p>
                                        <p>Capacity: {facility.capacity} Players</p>
                                        <p>Opening: {facility.openingTime}</p>
                                        <p>Closing: {facility.closingTime}</p>
                                        <p>Address: {facility.address}</p>
                                        <a href={facility.locationUrl} target="_blank" rel="noreferrer">View Location</a>
                                        <h5 className='text-success mt-3'>{facility.price} OMR / Hour</h5>
                                        <Link to={`/facilitydetails/${facility._id}`} className='btn btn-success w-100 mt-2'>
                                            View Details
                                        </Link>
                                    </div>
                                </div>
                            </Col>
                        )
                    })}
                </Row>
            </Container>
            <div className='border-top p-3 text-center text-muted'>
                © 2026 SportBook - Oman | About the Developers | Help | Privacy
            </div>
        </div>
    )
}
export default Home;