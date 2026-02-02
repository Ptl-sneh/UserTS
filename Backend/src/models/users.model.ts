import mongoose, {Document, Schema, Types, model} from 'mongoose';

export interface User extends Document{
    name : string,
    email:string,
    password:string,
    status : String,
    roles : Types.ObjectId,
    hobbies : string[],
    isDeleted : Boolean,
    deletedAt : Date,

}

const userSchema : Schema<User> = new mongoose.Schema<User>({
    name : {
        type : String,
        required : true
    },
    email : {
        type : String,
        required : true,
        unique : true
    },
    password : {
        type:String,
        required : true
    },
    status:{
        type : String,
        enum : ['active','inactive'],
        default : 'active'
    },
    hobbies : {
        type : [String]
    },
    roles : {
        role : mongoose.Schema.Types.ObjectId,
        ref : 'role'
    },
    isDeleted: {
        type : Boolean,
        default : false
    },
    deletedAt: {
        type : Date,
        default : null 
    },

},
    {timestamps : true}
);

export const userModel = mongoose.model<User>('User',userSchema);