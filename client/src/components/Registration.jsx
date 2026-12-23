
import { Formik, Form, Field, ErrorMessage } from 'formik';
import {Button, Col, Container, FormGroup,Label,Row, Alert} from 'reactstrap';
import { RegistrationValidation } from '../validations/RegistrationValidation';
import regImg from '../assets/Registeration.jpg';
import { useSelector,useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { register,resetStatus } from '../features/UserSlice';

const Registration = () => {
    const {isLoading,isError,message}=useSelector((state)=>state.user);
    const dispatch=useDispatch();
    const navigate=useNavigate();

    const handleRegister=async(values,{resetForm})=>{
        dispatch(resetStatus());
        const result=await dispatch(register(values));
        if(register.fulfilled.match(result)){
            resetForm();
            navigate("/",{replace:true});
        }
    }

    return (
        <div className='registration-page' style={{backgroundColor:'#f7f8fa'}}>

            <div style={{backgroundColor:'#061e30',padding:'15px 30px'}}>
                <Row className='align-items-center'>
                    <Col>
                        <h5 style={{color:'white'}}>SportBook</h5>
                    </Col>
                    <Col className='text-end'>
                        <Link to="/" style={{color:'white'}}>Login</Link>
                    </Col>
                </Row>
            </div>

            <Container>
                <Row className='justify-content-center align-items-center min-vh-100'>

                    <Col xs='12' md='6' lg='5'>
                        <img src={regImg} alt="Registration" className="img-fluid rounded"/>

                        <h2 className='mt-3'>
                            More play. Less planning.
                        </h2>

                        <p className='text-muted'>
                            Find your court, bring your team and book in minutes.
                        </p>
                    </Col>

                    <Col xs='12' sm='10' md='6' lg='5'>
                        <div className='registration-box bg-white border rounded p-4'>

                            <h2 className='text-center mb-2'>
                                Create your SportBook account
                            </h2>

                            <p className='text-center text-muted'>
                                Join players across Oman. Your account is free.
                            </p>

                            <Formik
                                initialValues={{uname:'',email:'',phone:'',password:'',profile:'',cpassword:'',terms:false}}
                                validationSchema={RegistrationValidation}
                                onSubmit={handleRegister}
                            >
                                <Form>
                                    {isError && (<Alert color="danger">{message}</Alert>)}

                                    <FormGroup>
                                        <Label for="uname">Full Name</Label>
                                        <Field name="uname" type="text" placeholder="Enter your full name" className="form-control"/>
                                        <ErrorMessage name="uname" component="p" style={{color:'red'}}/>
                                    </FormGroup>

                                    <FormGroup>
                                        <Label for="email">Email Address</Label>
                                        <Field name="email" type="email" placeholder="Enter your email" className="form-control"/>
                                        <ErrorMessage name="email" component="p" style={{color:'red'}}/>
                                    </FormGroup>

                                    <FormGroup>
                                        <Label for="phone">Mobile Number</Label>
                                        <Field name="phone" type="text" placeholder="Enter your mobile number" className="form-control"/>
                                        <ErrorMessage name="phone" component="p" style={{color:'red'}}/>
                                    </FormGroup>

                                    <FormGroup>
                                        <Label for="password">Password</Label>
                                        <Field name="password" type="password" placeholder="Enter your password" className="form-control"/>
                                        <ErrorMessage name="password" component="p" style={{color:'red'}}/>
                                        <p className='text-muted mt-2'>
                                            Use at least 8 characters, including a number and an uppercase letter.
                                        </p>
                                    </FormGroup>

                                    <FormGroup>
                                        <Label for="cpassword">Confirm Password</Label>
                                        <Field name="cpassword" type="password" placeholder="Confirm your password" className="form-control"/>
                                        <ErrorMessage name="cpassword" component="p" style={{color:'red'}}/>
                                    </FormGroup>

                                    <Button color='success' type='submit' className='w-100' disabled={isLoading}>
                                        {isLoading ? 'Loading...' : 'Sign Up'}
                                    </Button>

                                    <p className='text-center mt-3'>
                                        Already have an account? <Link to="/">Login</Link>
                                    </p>

                                    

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
    );
};

export default Registration;
