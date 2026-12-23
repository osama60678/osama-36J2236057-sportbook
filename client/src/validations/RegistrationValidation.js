import * as yup from 'yup';
 
export const RegistrationValidation = yup.object().shape({
    uname: yup.string().required("name is required..").min(3, "name must be at least 3 chars"),
    email: yup.string().required("email is required..").email("Enter valid email.."),
    phone: yup.string().required("mobile number is required..").matches(/^[7|9]\d{7}$/, "Enter valid Oman mobile number"),
    password: yup.string().required("enter password..").min(8, "password must be at least 8 chars").matches(/[A-Z]/, "password must include an uppercase letter").matches(/[0-9]/, "password must include a number"),
    cpassword: yup.string().required("confirm password..").oneOf([yup.ref("password")], "passwords must match"),
});