import {Schema,models,model} from "mongoose";
const S=new Schema({userId:{type:Schema.Types.ObjectId,ref:"User",required:true,unique:true},monthlyLimit:{type:Number,default:3000,min:0}},{timestamps:true});export default models.Budget||model("Budget",S);
