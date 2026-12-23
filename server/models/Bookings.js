import mongoose from 'mongoose';

const BookingSchema=mongoose.Schema({
    isDemo:{type:Boolean,default:false},
    facilityId:{type:String,required:true},
    email:{type:String,required:true},
    bookingDate:{type:String,required:true},
    startTime:{type:String,required:true},
    duration:{type:Number,required:true},
    numberOfPlayers:{type:Number,required:true},
    totalPrice:{type:Number,required:true},
    paymentMethod:{type:String,default:"Cash"},
    cancellationReason:String,
    status:{type:String,default:"Confirmed"}
},{timestamps:true});

const BookingModel=mongoose.model("Bookings",BookingSchema,"Bookings");
export default BookingModel;