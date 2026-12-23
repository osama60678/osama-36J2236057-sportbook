import {api} from './session'
import {createSlice,createAsyncThunk} from '@reduxjs/toolkit';
import axios from 'axios';

export const saveFacility=createAsyncThunk("facility/saveFacility",async(fdata,{rejectWithValue})=>{
    try{
        const response=await axios.post(api+"/saveFacility",fdata);
        if(response.data.facility)
            return response.data;
        else
            return rejectWithValue("Unable to add facility");
    }
    catch(error){
        return rejectWithValue(error.response?.data?.message||"Unable to add facility");
    }
});

export const getFacilities=createAsyncThunk("facility/getFacilities",async(_,{rejectWithValue})=>{
    try{
        const response=await axios.get(api+"/getfacilities");
        if(response.data.facilities)
            return response.data.facilities;
        else
            return rejectWithValue("Unable to load facilities");
    }
    catch(error){
        return rejectWithValue(error.response?.data?.message||"Unable to load facilities");
    }
});

export const updateFacility=createAsyncThunk("facility/updateFacility",async(fdata,{rejectWithValue})=>{
    try{
        const response=await axios.put(api+"/updateFacility",fdata);
        if(response.data.facility)
            return response.data;
        else
            return rejectWithValue("Unable to update facility");
    }
    catch(error){
        return rejectWithValue(error.response?.data?.message||"Unable to update facility");
    }
});

export const delFacility=createAsyncThunk("facility/delFacility",async(fid,{rejectWithValue})=>{
    try{
        const response=await axios.delete(`${api}/delFacility/${fid}`);
        if(response.data.facility)
            return response.data;
        else
            return rejectWithValue("Unable to delete facility");
    }
    catch(error){
        return rejectWithValue(error.response?.data?.message||"Unable to delete facility");
    }
});

const initialState={
    facilities:[],
    isLoading:false,
    isSucess:false,
    isError:false,
    isSaving:false,
    message:""
}

export const FacilitySlice=createSlice({
    name:"facility",
    initialState,
    reducers:{
        resetFacilityStatus:(state)=>{
            state.isLoading=false;
            state.isSucess=false;
            state.isError=false;
            state.isSaving=false;
            state.message="";
        }
    },
    extraReducers:(builder)=>{
        builder.addCase(saveFacility.pending,(state)=>{
            state.isSaving=true;
        })
        .addCase(saveFacility.fulfilled,(state,action)=>{
            state.isSaving=false;
            state.message=action.payload.message;
            state.isSucess=true;
        })
        .addCase(saveFacility.rejected,(state,action)=>{
            state.isSaving=false;
            state.isError=true;
            state.message=action.payload;
        })
        .addCase(getFacilities.pending,(state)=>{
            state.isLoading=true;
        })
        .addCase(getFacilities.fulfilled,(state,action)=>{
            state.isLoading=false;
            state.facilities=action.payload;
            state.isSucess=true;
        })
        .addCase(getFacilities.rejected,(state,action)=>{
            state.isLoading=false;
            state.isError=true;
            state.message=action.payload;
        })
        .addCase(updateFacility.pending,(state)=>{
            state.isSaving=true;
        })
        .addCase(updateFacility.fulfilled,(state,action)=>{
            state.isSaving=false;
            state.message=action.payload.message;
            state.isSucess=true;
        })
        .addCase(updateFacility.rejected,(state,action)=>{
            state.isSaving=false;
            state.isError=true;
            state.message=action.payload;
        })
        .addCase(delFacility.pending,(state)=>{
            state.isSaving=true;
        })
        .addCase(delFacility.fulfilled,(state,action)=>{
            state.isSaving=false;
            state.message=action.payload.message;
            state.isSucess=true;
            state.facilities=state.facilities.filter((f)=>f._id!==action.payload.facility._id);
        })
        .addCase(delFacility.rejected,(state,action)=>{
            state.isSaving=false;
            state.isError=true;
            state.message=action.payload;
        })
    }
});

export const {resetFacilityStatus}=FacilitySlice.actions;
export default FacilitySlice.reducer;