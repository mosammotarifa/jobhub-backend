const {ObjectId}= require ('mongodb')
const AppError = require('../utils/AppError')
const getUserProfile =async(req,res,next)=>{
    try{
const db= req.app.locals.db
const userCollection = db.collection('user')
const id = req.user.userId
if(!ObjectId.isValid(id)){
    throw new AppError('Invalied user id',400)
}
const userData = await userCollection.findOne({_id:new ObjectId (id) },{projection:{password:0}})
if(!userData){
    throw new AppError('user not found',404)
}
res.status(200).send({
    success:true,
    user:userData
})
    }catch(error){
        next(error)
    }
}
const updateUserProfile= async(req,res,next)=>{
    try{
const db = req.app.locals.db
const userCollection = db.collection("user")
const id= req.user.userId
if(!ObjectId.isValid(id)){
    throw new AppError("Invalid User Id",400)
}
const {name,phone,profileImage} = req.body
const updateData = {}
if(name !== undefined) updateData.name= name
if(phone !==undefined)updateData.phone =phone
if(profileImage !==undefined)updateData.profileImage =profileImage

if(Object.keys(updateData).length===0){
    throw new AppError("please provide at least one field to update",400)
}
const result = await userCollection.updateOne(
    {_id:new ObjectId(id)},
    {$set:updateData}
)
if(result.matchedCount===0){
    throw new AppError("User not found",404)
}
const updatedUser= await userCollection.findOne(
    {_id:new ObjectId(id)},{projection:{password:0}}
)
res.status(200).send({
    success:true,
    message:"Profile updated successfully",
    user:updatedUser
})
    }
    catch(error){
        next(error)
    }
}
module.exports={getUserProfile,updateUserProfile}