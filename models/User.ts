import {Schema,models,model} from "mongoose";
const S=new Schema({name:{type:String,trim:true,maxlength:80},email:{type:String,required:true,unique:true,lowercase:true,trim:true},password:{type:String,select:false},image:String,provider:{type:String,default:"credentials"}},{timestamps:true});export default models.User||model("User",S);
