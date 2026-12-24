const User = require('../models/user');
const getAllUsers = async (req,res) =>{
    try{
        const {role} = req.query;
        const filter = role ? {role} : {};
        const users = await User.find(filter).select('-password').sort({createdAt:-1});
        return res.status(200).json(users);
    }catch(error){
        return res.status(500).json({message:error.message});
    }
};


const getHosts = async (req,res)=>{
    try{
        const hosts = await User.find({role:host, isActive:true}).select('name email department phone').sort({name:1});
        return res.status(200).json(hosts);
    }catch(error){
        return res.status(500).json({message:error.message});
    }
}

const createStaffUser = async (res,req)=>{
    try{
    const {name , email, password , department ,phone}= req.body;
    const exists = await User.findOne({email});
    if (exists){
        return res.status(400).json({message:'Email already exists'});
    }

    const user = await User.create({name,email,password,phone,department:department || 'Operations',role:role || 'host',})
    res.status(201).json({message:'User created successfully',_id:user._id, name:user.name,email:user.email , department:user.dedpartment, phone :user.phone ,role:user.role,isActive:user.isActive});
    }catch(error){
        return res.status(500).json({message:error.message});
    }
}

const toggleUserStatus = async (req,res)=>{
    try{
        const user= await User.findById(req.params.id);
        if(!user){
            return res.status(404).json({message:'User not found'});
        }
        user.isActive = !user.isActive;
        await user.save();
        res.json({message : 'User status updated', isActive:user.isActive});
    }
    catch(error){
        res.status(500).json({message:error.message});
    }
};

const deleteUser = async (req,res)=>{
    try{
        const user = await User.findById(req.params.id);
        if(!user){
            return res.status(404).json({message:'User not found'});
        }
        await user.deleteOne();
        res.json({message:'User deleted successfully'});
    }catch(error){
        res.status(500).json({message:error.message});
    }
}

module.exports={
    getAllUsers,
    getHosts,
    createStaffUser,
    toggleUserStatus,
    deleteUser
};