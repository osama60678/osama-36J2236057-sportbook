import {configureStore} from '@reduxjs/toolkit';
import UserSlice from './features/UserSlice';
import FacilitySlice from './features/FacilitySlice';
import BookingSlice from './features/BookingSlice';

export const store=configureStore({
    reducer:{
        user:UserSlice,
        facility:FacilitySlice,
        booking:BookingSlice
    }
});