import {Button,Container,Row,Col,FormGroup,Label,Alert,Spinner} from 'reactstrap';
import {Formik,Form,Field,ErrorMessage} from 'formik';
import {useState,useEffect} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {useSelector,useDispatch} from 'react-redux';
import {checkEmail,resetPassword,resetStatus} from '../features/UserSlice';
import {EmailValidation,ForgotPasswordValidation} from '../validations/ForgotPasswordValidation';

const ForgotPassword=()=>{
    const [email,setEmail]=useState("");
    const [emailFound,setEmailFound]=useState(false);
    const {isLoading,isError,message}=useSelector((state)=>state.user);
    const dispatch=useDispatch();
    const navigate=useNavigate();

    useEffect(()=>{
        dispatch(resetStatus());
    },[dispatch]);

    const handleCheckEmail=async(values)=>{
        const result=await dispatch(checkEmail(values));
        if(checkEmail.fulfilled.match(result)){
            setEmail(values.email);
            setEmailFound(true);
        }
    }

    const handleReset=async(values,{resetForm})=>{
        const result=await dispatch(resetPassword({...values,email:email}));
        if(resetPassword.fulfilled.match(result)){
            resetForm();
            dispatch(resetStatus());
            navigate("/");
        }
    }

    return(
        <div className='min-vh-100 d-flex flex-column' style={{backgroundColor:'#f5f6f8'}}>
            <div style={{backgroundColor:'#061e30',padding:'15px 30px'}}>
                <Row className='align-items-center'>
                    <Col>
                        <h5 className='text-white mb-0'>SportBook</h5>
                    </Col>
                    <Col className='text-end'>
                        <Link to="/" className='text-white text-decoration-none me-3'>Login</Link>
                        <Link to="/register" className='btn btn-success'>Sign Up</Link>
                    </Col>
                </Row>
            </div>
            <Container className='flex-grow-1 d-flex align-items-center justify-content-center py-5'>
                <div className='bg-white border rounded p-4 w-100' style={{maxWidth:'450px'}}>
                    <h4 className='fw-bold'>{emailFound?"Reset Password":"Forgot Password?"}</h4>
                    {isError&&<Alert color="danger">{message}</Alert>}
                    {!emailFound?(
                        <>
                            <p className='text-muted mt-3'>Enter your account email address to reset your password.</p>
                            <Formik initialValues={{email:""}} validationSchema={EmailValidation} onSubmit={handleCheckEmail}>
                                <Form>
                                    <FormGroup>
                                        <Label>Email Address</Label>
                                        <Field type="email" name="email" placeholder="Enter your email" className='form-control'/>
                                        <ErrorMessage name="email" component="div" className='text-danger'/>
                                    </FormGroup>
                                    <Button type="submit" color="success" disabled={isLoading}>
                                        {isLoading?<Spinner size="sm"/>:"Continue"}
                                    </Button>
                                </Form>
                            </Formik>
                        </>
                    ):(
                        <>
                            <p className='text-muted'>Enter your new password.</p>
                            <FormGroup>
                                <Label>Email Address</Label>
                                <input type="email" value={email} className='form-control' disabled/>
                            </FormGroup>
                            <Formik initialValues={{password:"",cpassword:""}} validationSchema={ForgotPasswordValidation} onSubmit={handleReset}>
                                <Form>
                                    <FormGroup>
                                        <Label>New Password</Label>
                                        <Field type="password" name="password" placeholder="Enter new password" className='form-control'/>
                                        <ErrorMessage name="password" component="div" className='text-danger'/>
                                    </FormGroup>
                                    <FormGroup>
                                        <Label>Confirm New Password</Label>
                                        <Field type="password" name="cpassword" placeholder="Confirm new password" className='form-control'/>
                                        <ErrorMessage name="cpassword" component="div" className='text-danger'/>
                                    </FormGroup>
                                    <Button type="submit" color="success" disabled={isLoading}>
                                        {isLoading?<Spinner size="sm"/>:"Reset Password"}
                                    </Button>
                                </Form>
                            </Formik>
                        </>
                    )}
                    <div className='mt-3'>
                        <Link to="/" className='text-success text-decoration-none'>← Back to Login</Link>
                    </div>
                </div>
            </Container>
            <div className='border-top p-3 text-center text-muted'>
                © 2026 SportBook - Oman | About the Developers | Help | Privacy
            </div>
        </div>
    )
}
export default ForgotPassword;