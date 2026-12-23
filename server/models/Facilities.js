import mongoose from 'mongoose';

const FacilitySchema=mongoose.Schema({
    status:{type:String,enum:["Active","Inactive","Draft"],default:"Active"},
    amenities:[String],
    photos:[String],
    coordinates:String,
    isDemo:{type:Boolean,default:false},
    facilityName:{type:String,required:true},
    sportType:{type:String,required:true},
    wilayat:{type:String,required:true},
    description:{type:String,required:true},
    price:{type:Number,required:true},
    capacity:{type:Number,required:true},
    image:{type:String,required:true},
    openingTime:{type:String,required:true},
    closingTime:{type:String,required:true},
    address:{type:String,required:true},
    locationUrl:{type:String,required:true}
},{timestamps:true});

const FacilityModel=mongoose.model("Facilities",FacilitySchema,"Facilities");
export default FacilityModel;