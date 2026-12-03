const AppError = require("../utils/AppError");
const jwt = require("jsonwebtoken");
const bcrypt  =require('bcryptjs')

const registerUser = async (req, res, next) => {
  try {
    const db = req.app.locals.db;
    const userCollection = db.collection("user");
    const { name, email, password, phone, profileImage } = req.body;
    //check existing user
    const existingUser = await userCollection.findOne({
      email: email.toLowerCase(),
    });
    if (existingUser) {
      throw new AppError("Email already registered", 409);
    }
    //hashpassword
    const hashedPassword = await bcrypt.hash(password, 10);
    //Create New User
    const newUser = {
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      phone,
      profileImage: profileImage || null,
      role: "jobseeker",
    };
    //Save to DataBase user
    const result = await userCollection.insertOne(newUser);
    //JWt
    const token = jwt.sign(
      {
        userId: result.insertedId.toString(),
        email: newUser.email,
        role: newUser.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    ); //sed response
    res.status(201).send({
      success: true,
      message: "user registered successfully",
      token,
      user: {
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        profileImage: newUser.profileImage,
        role: newUser.role,
      },
    });
  } catch (error) {
    next(error);
  }
};
const loginUser =async(req,res,next )=>{
  try{
const db = req.app.locals.db
const userCollection = db.collection("user")
const {email,password}= req.body
//find user
const user =await  userCollection.findOne({email:email.toLowerCase()})
if(!user){
  throw new AppError("Invalied email or password",401)
}
//compare password
const isPasswordMatch = await bcrypt.compare(password,user.password)
if(!isPasswordMatch){
  throw new AppError("Invalid email or password",401)
}
//genarete JWT
const token = jwt.sign({
  userId:user._id.toString(),
  email:user.email,
  role:user.role
},
process.env.JWT_SECRET,
{expiresIn:"7d"}
)
res.status(200).send({
  success:true,
  message:'Login Successfully',
  token,
  user:{
    name:user.name,
    email:user.email,
    phone:user.phone,
    role:user.role,
    profileImage:user.profileImage
  }
})
  }catch(error){
    next (error)
  }
}
module.exports = { registerUser ,loginUser};
