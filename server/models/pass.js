const mongoose= require('mongoose');

const passSchema = new mongoose.Schema({
    passCode:{
        type:String,
        required:true,
        unique:true
    },
    appointment:{
        type : mongoose.Schema.Types.ObjectId,
        ref:'Appointment',
        required:true
    },
    vistor:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Visitor',
        reruired:true
    },
    host:{
        type:Mongoose.Schema.Types.ObjectId,
        ref:'User',
        required:true
    },
    issuedBy:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User',
    },
    qrDataUrl:{
        type:String,
        required:true
    },
    pdfUrl:{
        type:String,
        required:true
    },
    validFrom:{
        type:Date,
        required:true
    },
    validUntil:{
        type:Date,
        required:true
    },
    status:{
        type:String,
        enum:['active','checked-in','checked-out','expired','revoked'],
        default:'active'
    }
},{timestamps:true});

module.exports=mongoose.model('Pass',passSchema);