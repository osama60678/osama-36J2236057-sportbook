import {Nearby} from './Nearby'
import {nearest} from './distance'
import {Button,Col,Container,Input,Row,Spinner,Alert,Label,FormGroup} from 'reactstrap';
import {useEffect,useState} from 'react';
import {useSelector,useDispatch} from 'react-redux';
import {useNavigate,Link} from 'react-router-dom';
import {getFacilities} from '../features/FacilitySlice';
import {resetStatus} from '../features/UserSlice';

const Facilities=()=>{
    const email=useSelector((state)=>state.user.user.email);
    const {facilities,isLoading,isError,message}=useSelector((state)=>state.facility);
    const navigate=useNavigate();
    const dispatch=useDispatch();
    const [origin,setOrigin]=useState(null);
    const [search,setSearch]=useState("");
    const [searchValue,setSearchValue]=useState("");
    const [sport,setSport]=useState("");
    const [sportValue,setSportValue]=useState("");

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

    const handleFilter=()=>{
        setSportValue(sport);
    }

    const handleClear=()=>{
        setOrigin(null);
        setSport("");
        setSportValue("");
        setSearch("");
        setSearchValue("");
    }

    const filteredFacilities=facilities.filter((facility)=>
        (facility.facilityName.toLowerCase().includes(searchValue)||
        facility.sportType.toLowerCase().includes(searchValue)||
        facility.wilayat.toLowerCase().includes(searchValue))&&
        (sportValue===""||facility.sportType===sportValue)
    );

    return(
        <div className='min-vh-100' style={{backgroundColor:'#f5f6f8'}}>
            <div style={{backgroundColor:'#061e30',padding:'15px 30px'}}>
                <Row className='align-items-center'>
                    <Col md='2'>
                        <h5 className='text-white'>SportBook</h5>
                    </Col>
                    <Col md='5' className='d-flex gap-4'>
                        <Link to="/home" className='text-white text-decoration-none'>Home</Link>
                        <Link to="/facilities" className='text-success text-decoration-none'>Facilities</Link>
                        <Link to="/mybookings" className='text-white text-decoration-none'>My Bookings</Link>
                        <Link to="/about" className='text-white text-decoration-none'>About</Link>
                        <Link to="/editprofile" className='text-white text-decoration-none'>Profile</Link>
                    </Col>
                    <Col md='3'>
                        <div className='d-flex gap-2'>
                            <Input type="text" placeholder="Search facilities..." value={search} onChange={(e)=>setSearch(e.target.value)}/>
                            <Button color="success" onClick={handleSearch}>Search</Button>
                        </div>
                    </Col>
                    <Col md='2' className='text-end'>
                        <Button color="danger" onClick={handleLogout}>Logout</Button>
                    </Col>
                </Row>
            </div>
            <Container fluid className='p-4'>
                <h2 className='fw-bold'>Sports Facilities</h2>
                <p className='text-muted'>Find and book the best sports facilities near you</p>
                <p className='text-muted'>{filteredFacilities.length} Facilities Found</p>
                <Row>
                    <Col md='3' lg='2'>
                        <div className='bg-white border rounded p-3 mb-4'>
                            <h5>Filters</h5>
                            <Nearby enabled={!!origin} onChange={setOrigin}/>
                            <hr/>
                            <h6 className='mb-3'>Sport Type</h6>
                            {["Football","Padel","Tennis","Basketball","Volleyball","Swimming"].map((type)=>{
                                return(
                                    <FormGroup check key={type} className='mb-2'>
                                        <Input type="radio" name="sport" id={type} checked={sport===type} onChange={()=>setSport(type)}/>
                                        <Label check for={type}>{type}</Label>
                                    </FormGroup>
                                )
                            })}
                            <Button color="success" className='w-100 mt-3' onClick={handleFilter}>Apply Filters</Button>
                            <Button color="light" className='w-100 mt-2 border' onClick={handleClear}>Clear All</Button>
                        </div>
                    </Col>
                    <Col md='9' lg='10'>
                        {isError&&<Alert color="danger">{message}</Alert>}
                        {isLoading&&<Spinner/>}
                        {!isLoading&&!isError&&filteredFacilities.length===0&&(
                            <div className='bg-white border rounded p-4 text-center'>
                                No facilities found.
                            </div>
                        )}
                        <Row>
                            {nearest(filteredFacilities,origin).map((facility)=>{
                                return(
                                    <Col md='6' lg='4' className='mb-4' key={facility._id}>
                                        <div className='bg-white border rounded p-3 h-100 d-flex flex-column'>
                                            <img src={facility.image} alt={facility.facilityName} className='w-100 rounded mb-3' style={{height:'200px',objectFit:'cover'}}/>
                                            <div>
                                                <span className='d-inline-block text-success bg-success-subtle rounded px-2 py-1'>
                                                    {facility.sportType}
                                                </span>
                                            </div>
                                            <h5 className='mt-2 fw-bold'>{facility.facilityName}</h5>
                                            {origin&&<p className="text-success mb-1">{facility.km==null?"Location unavailable":facility.km.toFixed(1)+" km away"}</p>}
                                            <p className='text-muted mb-2'>{facility.wilayat} | {facility.address}</p>
                                            <p className='text-muted mb-2'>
                                                Capacity: {facility.capacity} Players
                                            </p>
                                            <p className='text-muted mb-2'>
                                                {facility.openingTime} - {facility.closingTime}
                                            </p>
                                            <div className='d-flex justify-content-between align-items-center mt-auto'>
                                                <h6 className='fw-bold mb-0'>{facility.price} OMR / hour</h6>
                                                <Link to={`/facilitydetails/${facility._id}`} className='btn btn-success'>
                                                    View Details
                                                </Link>
                                            </div>
                                        </div>
                                    </Col>
                                )
                            })}
                        </Row>
                    </Col>
                </Row>
            </Container>
            <div className='border-top p-3 text-center text-muted'>
                © 2026 SportBook - Oman | About the Developers | Help | Privacy
            </div>
        </div>
    )
}
export default Facilities;
