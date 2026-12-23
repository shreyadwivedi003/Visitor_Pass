const jwt= require('jsonwebtoken');
const User= require('../models/user');

const generateToken= (id)=>{
    return jwt.sign({id}, process.env.JWT_SECRET,{expressIn:'7d'});
};

const registerUser= async (req,res)=>{
    try{
        const {name , email ,password,role}=req.body;
        if(!name || !email || !password || !role){
            return res.status(400).json({message:'Please fill all the fields'});
        }
        const existingUser= await User.findOne({email});
        if(existingUser){
            return res.status(400).json({message:'User already exists'});
        }
        const assignedRole= ['visitor','host'].includes(role) ? role : 'visitor';
        const user = await User.create({
            name,email,password,role:assignedRole,
            department: department || 'General'
        });
        res.status(201).json({
            _id:user._id,
            name:user.name,
            email:user.email,
            role:user.role,
            phone:user.phone,
            department:user.department,
            token:generateToken(user._id)
        });
    }catch(error){
        res.status(500).json({message:error.message});
    }
};

const loginUser= async (req,res)=>{
    try{
        const {email,password}=req.body;
        const user = await User.findOne({email});
        if(!user || !(await user.matchPassword(password))){
            return res.status(401).json({message:'Invalid email or password'});
        }
        if(!user.isActive){
            return res.status(403).json({message:'Account is not active'});
        }
        res.json({
            _id:user._id,
            name:user.name,
            email:user.email,
            role:user.role,
            phone:user.phone,
            department:user.department,
            token:generateToken(user._id)
        });
    }
    catch(error){
        res.status(500).json({
            message:error.message
        });
    }
};
const getUser = async (req,res)=>{
    res.json(req.user);
};
module.exports= {
    registerUser,
    loginUser,
    getUser
}