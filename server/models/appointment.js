const mongoose= require('mongoose');

const appointmentSchema = new mongoose.Schema({
    visitor:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Visitor',
        required:true
    },
    host:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User',
        required:true
    },
    purpose:{
        type:String,
        required:true,
        trim:true
    },
    visitDate:{
        type:Date,
        required:true
    },
    timeSLot:{
        type:String,
        required:true
    },
    status:{
        type:String,
        enum:['pending','approved','pending','completed'],
        default:'pending'
    },
    createdBy:{
        type:mongoose.Schema.Types.ObjectId,
        enum:['Visitor','User','Host','Security'],
        default:'Visitor'
    },
    remarks:{
        type:String,
        default:''
    }
},{timestamps:true});

module.exports=mongoose.model('Appointment',appointmentSchema);