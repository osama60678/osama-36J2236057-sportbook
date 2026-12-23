import {api} from './session'
import {createSlice,createAsyncThunk} from '@reduxjs/toolkit';
import axios from 'axios';
import {setSession} from './session';

export const login=createAsyncThunk("user/login",async(udata,{rejectWithValue})=>{
    try{
        const response=await axios.post(api+"/login",udata);
        if(response.data.user){
            await setSession(response.data.token);
            delete response.data.token;
            return response.data;
        }
        else
            return rejectWithValue(response?.data?.message||"Invalid Credentials");
    }
    catch(error){
        return rejectWithValue(error.response?.data?.message||"Invalid Credentials");
    }
});

export const register=createAsyncThunk("user/register",async(udata,{rejectWithValue})=>{
    try{
        const response=await axios.post(api+"/register",udata);
        if(response.data.message==="User Registered")
            return response.data;
        else
            return rejectWithValue(response?.data?.message||"Error in Registration");
    }
    catch(error){
        return rejectWithValue(error.response?.data?.message||"Error in Registration");
    }
});

export const checkEmail=createAsyncThunk("user/checkEmail",async(udata,{rejectWithValue})=>{
    try{
        const response=await axios.post(api+"/checkEmail",udata);
        if(response.data.message==="Email found")
            return response.data;
        else
            return rejectWithValue("Email not found");
    }
    catch(error){
        return rejectWithValue(error.response?.data?.message||"Unable to check email");
    }
});

export const resetPassword=createAsyncThunk("user/resetPassword",async(udata,{rejectWithValue})=>{
    try{
        const response=await axios.put(api+"/resetPassword",udata);
        if(response.data.message==="Password updated successfully")
            return response.data;
        else
            return rejectWithValue("Unable to reset password");
    }
    catch(error){
        return rejectWithValue(error.response?.data?.message||"Unable to reset password");
    }
});

const initialState={
    user:{},
    isLoading:false,
    isSucess:false,
    isError:false,
    message:""
}

export const UserSlice=createSlice({
    name:"user",
    initialState,
    reducers:{
        resetStatus:(state)=>{
            state.user={};
            state.isLoading=false;
            state.isSucess=false;
            state.isError=false;
            state.message="";
        }
    },
    extraReducers:(builder)=>{
        builder.addCase(login.pending,(state)=>{
            state.isLoading=true;
            state.isError=false;
            state.isSucess=false;
            state.message="";
        })
        .addCase(login.fulfilled,(state,action)=>{
            state.isLoading=false;
            state.user=action.payload.user;
            state.message=action.payload.message;
            state.isSucess=true;
            state.isError=false;
        })
        .addCase(login.rejected,(state,action)=>{
            state.isLoading=false;
            state.isError=true;
            state.isSucess=false;
            state.message=action.payload;
        })
        .addCase(register.pending,(state)=>{
            state.isLoading=true;
            state.isError=false;
            state.isSucess=false;
            state.message="";
        })
        .addCase(register.fulfilled,(state,action)=>{
            state.isLoading=false;
            state.message=action.payload.message;
            state.isSucess=true;
            state.isError=false;
        })
        .addCase(register.rejected,(state,action)=>{
            state.isLoading=false;
            state.isError=true;
            state.isSucess=false;
            state.message=action.payload;
        })
        .addCase(checkEmail.pending,(state)=>{
            state.isLoading=true;
            state.isError=false;
            state.isSucess=false;
            state.message="";
        })
        .addCase(checkEmail.fulfilled,(state,action)=>{
            state.isLoading=false;
            state.isSucess=true;
            state.isError=false;
            state.message=action.payload.message;
        })
        .addCase(checkEmail.rejected,(state,action)=>{
            state.isLoading=false;
            state.isError=true;
            state.isSucess=false;
            state.message=action.payload;
        })
        .addCase(resetPassword.pending,(state)=>{
            state.isLoading=true;
            state.isError=false;
            state.isSucess=false;
            state.message="";
        })
        .addCase(resetPassword.fulfilled,(state,action)=>{
            state.isLoading=false;
            state.isSucess=true;
            state.isError=false;
            state.message=action.payload.message;
        })
        .addCase(resetPassword.rejected,(state,action)=>{
            state.isLoading=false;
            state.isError=true;
            state.isSucess=false;
            state.message=action.payload;
        })
    }
});

export const {resetStatus}=UserSlice.actions;
export default UserSlice.reducer;
