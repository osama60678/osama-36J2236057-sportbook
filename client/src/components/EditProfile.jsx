import {Button,Col,Container,Input,Row,Alert,Label,FormGroup,Form} from 'reactstrap';
import {useEffect,useState} from 'react';
import {useSelector,useDispatch} from 'react-redux';
import {useNavigate,Link} from 'react-router-dom';
import {resetStatus} from '../features/UserSlice';

const getSavedProfile=(email)=>{
    try{
        return JSON.parse(localStorage.getItem("profile_"+email))||{};
    }
    catch{
        return {};
    }
}

const EditProfile=()=>{
    const user=useSelector((state)=>state.user.user);
    const email=user?.email;
    const navigate=useNavigate();
    const dispatch=useDispatch();
    const [profile,setProfile]=useState(()=>{
        const saved=getSavedProfile(email);
        return{
            uname:saved.uname??user?.uname??"",
            phone:saved.phone??user?.phone??""
        };
    });
    const [error,setError]=useState("");
    const [success,setSuccess]=useState("");

    useEffect(()=>{
        if(!email){
            navigate("/");
        }
    },[email,navigate]);

    const handleLogout=()=>{
        dispatch(resetStatus());
        navigate("/",{replace:true});
    }

    const handleChange=(e)=>{
        setProfile({...profile,[e.target.name]:e.target.value});
        setError("");
        setSuccess("");
    }

    const handleSubmit=(e)=>{
        e.preventDefault();
        const updated={
            uname:profile.uname.trim(),
            phone:profile.phone.trim()
        };
        if(updated.uname.length<3){
            setError("Name must be at least 3 characters.");
            return;
        }
        if(!/^[79]\d{7}$/.test(updated.phone)){
            setError("Enter a valid Oman mobile number (8 digits starting with 7 or 9).");
            return;
        }
        try{
            localStorage.setItem("profile_"+email,JSON.stringify(updated));
            setProfile(updated);
            setSuccess("Profile updated successfully.");
        }
        catch{
            setError("Could not save your profile. Please try again.");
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
                        <Link to="/mybookings" className='text-white text-decoration-none'>My Bookings</Link>
                        <Link to="/about" className='text-white text-decoration-none'>About</Link>
                        <Link to="/editprofile" className='text-success text-decoration-none'>Profile</Link>
                    </Col>
                    <Col md='2' className='text-end'>
                        <Button color="danger" onClick={handleLogout}>Logout</Button>
                    </Col>
                </Row>
            </div>
            <Container className='p-4'>
                <Row className='justify-content-center'>
                    <Col md='8' lg='6'>
                        <h2 className='fw-bold'>Edit Profile</h2>
                        <p className='text-muted'>Update your personal details</p>
                        <div className='bg-white border rounded p-4'>
                            {error&&<Alert color="danger">{error}</Alert>}
                            {success&&<Alert color="success">{success}</Alert>}
                            <Form onSubmit={handleSubmit}>
                                <FormGroup>
                                    <Label for="uname">Full Name</Label>
                                    <Input type="text" id="uname" name="uname" placeholder="Enter your name" value={profile.uname} onChange={handleChange}/>
                                </FormGroup>
                                <FormGroup>
                                    <Label for="email">Email</Label>
                                    <Input type="email" id="email" value={email||""} disabled/>
                                </FormGroup>
                                <FormGroup>
                                    <Label for="phone">Phone Number</Label>
                                    <Input type="tel" id="phone" name="phone" placeholder="9XXXXXXX" value={profile.phone} onChange={handleChange}/>
                                </FormGroup>
                                <div className='d-flex gap-2 mt-4'>
                                    <Button type="submit" color="success" className='w-100'>Save Changes</Button>
                                    <Button type="button" color="light" className='w-100 border' onClick={()=>navigate("/home")}>Cancel</Button>
                                </div>
                            </Form>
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
export default EditProfile;
