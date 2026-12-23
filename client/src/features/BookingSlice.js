import {api} from './session'
import {createSlice,createAsyncThunk} from '@reduxjs/toolkit';
import axios from 'axios';

export const getBookings=createAsyncThunk("booking/getBookings",async(fid,{rejectWithValue})=>{
    try{
        const response=await axios.get(`${api}/getBookings/${fid}`);
        if(response.data.bookings)
            return response.data.bookings;
        else
            return rejectWithValue("Unable to load bookings");
    }
    catch(error){
        return rejectWithValue(error.response?.data?.message||"Unable to load bookings");
    }
});

export const saveBooking=createAsyncThunk("booking/saveBooking",async(bdata,{rejectWithValue})=>{
    try{
        const response=await axios.post(api+"/saveBooking",bdata);
        if(response.data.booking)
            return response.data;
        else
            return rejectWithValue("Unable to save booking");
    }
    catch(error){
        return rejectWithValue(error.response?.data?.message||"Unable to save booking");
    }
});

export const getMyBookings=createAsyncThunk("booking/getMyBookings",async(email,{rejectWithValue})=>{
    try{
        const response=await axios.get(`${api}/getMyBookings/${email}`);
        if(response.data.bookings)
            return response.data.bookings;
        else
            return rejectWithValue("Unable to load your bookings");
    }
    catch(error){
        return rejectWithValue(error.response?.data?.message||"Unable to load your bookings");
    }
});

export const cancelBooking=createAsyncThunk("booking/cancelBooking",async(bdata,{rejectWithValue})=>{
    try{
        const response=await axios.put(api+"/cancelBooking",bdata);
        if(response.data.booking)
            return response.data;
        else
            return rejectWithValue("Unable to cancel booking");
    }
    catch(error){
        return rejectWithValue(error.response?.data?.message||"Unable to cancel booking");
    }
});

const initialState={
    bookings:[],
    myBookings:[],
    isLoading:false,
    isSaving:false,
    isSucess:false,
    isError:false,
    message:""
}

export const BookingSlice=createSlice({
    name:"booking",
    initialState,
    reducers:{
        resetBookingStatus:(state)=>{
            state.isLoading=false;
            state.isSaving=false;
            state.isSucess=false;
            state.isError=false;
            state.message="";
        }
    },
    extraReducers:(builder)=>{
        builder.addCase(getBookings.pending,(state)=>{
            state.isLoading=true;
        })
        .addCase(getBookings.fulfilled,(state,action)=>{
            state.isLoading=false;
            state.bookings=action.payload;
        })
        .addCase(getBookings.rejected,(state,action)=>{
            state.isLoading=false;
            state.isError=true;
            state.message=action.payload;
        })
        .addCase(saveBooking.pending,(state)=>{
            state.isSaving=true;
        })
        .addCase(saveBooking.fulfilled,(state,action)=>{
            state.isSaving=false;
            state.isSucess=true;
            state.message=action.payload.message;
            state.bookings.push(action.payload.booking);
        })
        .addCase(saveBooking.rejected,(state,action)=>{
            state.isSaving=false;
            state.isError=true;
            state.message=action.payload;
        })
        .addCase(getMyBookings.pending,(state)=>{
            state.isLoading=true;
            state.isError=false;
            state.myBookings=[];
        })
        .addCase(getMyBookings.fulfilled,(state,action)=>{
            state.isLoading=false;
            state.myBookings=action.payload;
        })
        .addCase(getMyBookings.rejected,(state,action)=>{
            state.isLoading=false;
            state.isError=true;
            state.message=action.payload;
        })
        .addCase(cancelBooking.pending,(state)=>{
            state.isSaving=true;
            state.isSucess=false;
            state.isError=false;
            state.message="";
        })
        .addCase(cancelBooking.fulfilled,(state,action)=>{
            state.isSaving=false;
            state.isSucess=true;
            state.message=action.payload.message;
            const booking=state.myBookings.find((b)=>b._id===action.payload.booking._id);
            if(booking){
                booking.status="Cancelled";
            }
            state.bookings=state.bookings.filter((b)=>b._id!==action.payload.booking._id);
        })
        .addCase(cancelBooking.rejected,(state,action)=>{
            state.isSaving=false;
            state.isError=true;
            state.message=action.payload;
        })
    }
});

export const {resetBookingStatus}=BookingSlice.actions;
export default BookingSlice.reducer;