import * as yup from 'yup';

export const EmailValidation=yup.object().shape({
    email:yup.string().email("Invalid email address").required("Email is required")
});

export const ForgotPasswordValidation=yup.object().shape({
    password:yup.string().min(8,"Password must contain at least 8 characters").required("New password is required"),
    cpassword:yup.string().oneOf([yup.ref('password')],"Passwords do not match").required("Confirm password is required")
});