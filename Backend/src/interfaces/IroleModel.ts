import {Document, Types} from 'mongoose';

export interface IRole extends Document{
    rolename : string,
    permissions : Types.ObjectId[],
    isDeleted : Boolean,
    deletedAt : Date,
    status : String
}