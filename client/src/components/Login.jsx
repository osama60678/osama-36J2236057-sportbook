import {Alert,Button,Col,Container,FormGroup,Label,Row,Spinner} from 'reactstrap';
import {Formik,Form,Field,ErrorMessage} from 'formik';
import {LoginValidation} from '../validations/LoginValidation';
import {login,resetStatus} from '../features/UserSlice';
import {useSelector,useDispatch} from 'react-redux';
import {Link} from 'react-router-dom';
import regImg from '../assets/Registeration.jpg';

const Login=()=>{
    const {isLoading,isError,message}=useSelector((state)=>state.user);
    const dispatch=useDispatch();

    const handleLogin=async(values,{resetForm})=>{
        dispatch(resetStatus());
        const result=await dispatch(login(values));
        if(login.fulfilled.match(result)){
            resetForm();
        }
    }

    return(
        <div className='login-page' style={{backgroundColor:'white'}}>
            <div style={{backgroundColor:'#061e30',padding:'15px 30px'}}>
                <Row className='align-items-center'>
                    <Col>
                        <h5 style={{color:'white'}}>SportBook</h5>
                    </Col>
                    <Col className='text-end'>
                        <Link to="/register" style={{color:'white'}}>Sign Up</Link>
                    </Col>
                </Row>
            </div>
            <Container>
                <Row className='justify-content-center align-items-center min-vh-100'>
                    <Col xs='12' md='6' lg='5'>
                        <img src={regImg} alt="Login" className='img-fluid rounded'/>
                        <h2 className='mt-3'>Your next game starts here.</h2>
                        <p className='text-muted'>Book the best sports facilities across Oman.</p>
                    </Col>
                    <Col xs='12' sm='10' md='6' lg='5'>
                        <div className='login-box bg-white border rounded p-4'>
                            <h4>Welcome back</h4>
                            <p className='text-muted mb-4'>Log in to manage your bookings and get back to playing.</p>
                            <Formik initialValues={{email:'',password:''}} validationSchema={LoginValidation} onSubmit={handleLogin}>
                                <Form>
                                    {isError&&<Alert color="danger">{message}</Alert>}
                                    <FormGroup>
                                        <Label>Email Address</Label>
                                        <Field name="email" type="email" placeholder="Enter your email" className='form-control'/>
                                        <ErrorMessage name="email" component="p" style={{color:'red'}}/>
                                    </FormGroup>
                                    <FormGroup>
                                        <Label>Password</Label>
                                        <Field name="password" type="password" placeholder="Enter password" className='form-control'/>
                                        <ErrorMessage name="password" component="p" style={{color:'red'}}/>
                                    </FormGroup>
                                    <div className='text-end mb-4'>
                                        <Link to="/forgotpassword" className='text-success text-decoration-none'>Forgot Password?</Link>
                                    </div>
                                    <Button color="success" type="submit" disabled={isLoading}>
                                        {isLoading?<Spinner size="sm"/>:"Login"}
                                    </Button>
                                </Form>
                            </Formik>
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
export default Login;
