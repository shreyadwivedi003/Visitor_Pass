const Appointment = require('../models/appointment');
const Visitor = require('../models/visitor');
const User = require('../models/user');
const sendNotification = require('../utils/sendNotification');
const { createPassForAppointment } =  require('/passController');

const createAppointment = async (req,res)=>{
    try{
        const {
            visitorId,
            fullName,
            email,
            phone,
            company,
            idProofType,
            idProofNumber,
            hostId,
            purpose,
            visitDate,
            timeSlot
        } = req.body;
        if(!hostId || !purpose || !visitDate || !timeSlot){
            return res.status(400).json({message:'All the fields are required'});
        }
        const hostUser = await User.findById(hostId);
        if(!hostUser){
            return res.status(404).json({message:'Host not found'});
        }
        let resolvedVisitorId = visitorId;
        if(!resolvedVisitorId){
            if(!fullname || !email || !phone || !idProofNumber){
                return res.status(400).json({message:'Visitor details and id prrof are required. '})
            }
            const photoUrl = req.file ? `/uploads/${req.file.filename}` : ``;
            const newVisitor = await Visitor.create({
                fullname,
                email,
                phone,
                company : company || 'Individual',
                idProofType : idProofType || 'Aadhar',
                idProofNumber,
                photoUrl,
                userAccount : req.user.role === 'visitor' ? req.user._id : null;
            });
            resolvedVisitorId= newVisitor._id;
        }
        const isAutoApproved = ['host','admin'].includes(req.user,role);
        const appointment = await Appointment.create({
            visitor:resolvedVisitorId,
            host:hostId,
            purpose,
            visitDate,
            timeSlot,
            status: isAutoApproved ? 'approved' : 'pending';
            createdByRole:req.user.role;
        });
        const populated= await Appointment.findById(appintment._id).populate('visitor').populate('host','name email department phone');
        let generatedPass = null;
        if(isAutoApproved){
            generatedPass=await createPassForAppointment(appointment._id,req.user._id);
        }
        else{
            await sendNotification({
                email:hostUser.email,
                phone:hostUser.phone,
                subject: 'New Visitor Appointment Request',
                message: `${populated.visitor.fullName} has requested a visit on ${new Date(visitDate).toLocaleDateString} (${timeSlot}) for: ${purpose}.`

            });
        }
        res.status(201).json({appointment:populated,pass:generatedPass});
    }catch(error){
        res.status(500).json({message:error.message});
    }
};

const getAppointments = async (req,res)=>{
    try{
        const {status} = req.query;
        const filter ={};
        if(status){
            filter.status=status;
        }
        if(req.user.role==='host'){
            filter.host=req.user._id;
        }
        let appointments = await Appointment.find(filter).populate('visitor').populate('host','name email department phone').sort({createdAt:-1});
        if(req.user.role ==='visitor'){
            appointments = appointments.filter(
                (appt)=>
                    appt.visitor && (String(appt.visitor.userAccount)===String(req.user._id) || appt.visitor.email === req.user.email)
            )
        }
        res.json(appointments);
    }catch(error){
        res.status(500).json({message:error.message});
    }
};

const updateAppointments = async (req,res)=>{
    try{
        const {status,remarks}=req.body;
        if(!['approved','rejected'].includes(status)){
            return res.status(400).json({message:'Status must be approved or rejected.'})
        }
        const appointment=await Appointment.findById(req.params.id).populate('visitor').populate('host','name email department');
        if(!appointment){
            return res.status(404).json({message:'Appointment not found'});
        }
        if(req.user.role === 'host' && String(appointment.host._id) !== String(req.user._id)){
            return res.status(403).json({message:'Not authorised to update this appointment'});
        }
        appointment.status=status;
        if(remarks) appointment.remarks = remarks;
        await appointment.save();
        let pass=null;
        if(status === 'approved'){
            pass= await createPassForAppointment(appointment._id,req.user._id);
        }else{
            await sendNotification({
                email: appointment.visitor.email,
                phone: appointment.visitor.phone,
                message:`Hello ${appointment.visitor.fullname}, your visit request was declined. ${remarks ? 'Reason: ' + remarks : ''}`,
                subject: 'Visitor Appointment update'
            }) ;
        }
        res.json({appointment,pass});
    }catch(error){
        res.status(500).json({message:error.message});
    }
};

module.exports = {createAppointment, getAppointments, updateAppointments};