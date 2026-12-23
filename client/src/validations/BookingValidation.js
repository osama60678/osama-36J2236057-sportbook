import * as yup from 'yup';

export const BookingValidation=yup.object().shape({
    bookingDate:yup.string().required("Booking date is required"),
    startTime:yup.string().required("Start time is required"),
    duration:yup.number().required("Duration is required").min(1,"Minimum duration is 1 hour"),
    numberOfPlayers:yup.number().required("Number of players is required").min(1,"Minimum is 1 player")
});