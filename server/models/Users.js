import mongoose from 'mongoose';

const UserSchema=mongoose.Schema({
    email:{type:String,required:true,unique:true},
    uname:{type:String,required:true},
    password:{type:String,required:true},
    profile:{type:String},
    phone:{type:String,required:true},
    suspended:{type:Boolean,default:false},
    suspensionReason:String,
    role:{type:String,default:"user"}
},{timestamps:true});

const UserModel=mongoose.model("Users",UserSchema,"Users");
export default UserModel;