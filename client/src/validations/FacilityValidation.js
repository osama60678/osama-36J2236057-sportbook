import * as yup from 'yup';

export const FacilityValidation=yup.object().shape({
    facilityName:yup.string().required("Facility name is required").min(3,"Name must be at least 3 characters"),
    sportType:yup.string().required("Sport type is required"),
    wilayat:yup.string().required("Wilayat is required"),
    description:yup.string().required("Description is required"),
    price:yup.number().required("Price is required").min(1,"Enter valid price"),
    capacity:yup.number().required("Capacity is required").min(1,"Enter valid capacity"),
    image:yup.string().required("Image URL is required").url("Enter valid image URL"),
    openingTime:yup.string().required("Opening time is required"),
    closingTime:yup.string().required("Closing time is required"),
    address:yup.string().required("Address is required"),
    locationUrl:yup.string().required("Location URL is required").url("Enter valid location URL")
});