import mongoose, {Document, Schema, model, Types} from "mongoose";
import type {IRole} from '@/interfaces/IroleModel.ts'

const roleSchema : Schema<IRole> = new mongoose.Schema<IRole>({
    rolename : {
        type : String,
        required : true,
        unique : true
    },
    permissions:[{
        type : mongoose.Schema.Types.ObjectId,
        ref : 'Module'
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

export const roleModel = mongoose.model<IRole>('Role',roleSchema);