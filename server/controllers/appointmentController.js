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
    }
}