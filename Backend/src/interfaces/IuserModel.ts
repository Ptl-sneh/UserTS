import {Document, Types} from 'mongoose'

export interface IUser extends Document{
    name : string,
    email:string,
    password:string,
    status : String,
    roles : Types.ObjectId,
    hobbies : string[],
    isDeleted : Boolean,
    deletedAt : Date,

}