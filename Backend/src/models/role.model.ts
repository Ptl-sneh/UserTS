import mongoose, {Document, Schema, model, Types} from "mongoose";

export interface Role extends Document{
    rolename : string,
    permissions : Types.ObjectId[],
    isDeleted : Boolean,
    deletedAt : Date,
    status : String
}

const roleSchema : Schema<Role> = new mongoose.Schema<Role>({
    rolename : {
        type : String,
        required : true,
        unique : true
    },
    permissions:[{
        type : mongoose.Schema.Types.ObjectId,
        ref : 'module'
    }],
    status:{
        type : String,
        enum : ['active','inactive'],
        default : 'active'
    },
    isDeleted : {
        type : Boolean,
        default : false
    },
    deletedAt:{
        type : Date,
        default : null
    }
},{timestamps : true})

export const roleModel = mongoose.model<Role>('Role',roleSchema);