import mongoose, {Document, Schema ,model} from 'mongoose';

export interface Module extends Document{
    modulename : string,
    actions : string,
    status : string
}

const moduleSchema : Schema<Module> = new mongoose.Schema<Module>({
    modulename:{
        type : String,
        required : true
    },
    actions: {
        type : String,
        required : true
    },
    status : {
        type : String,
        enum : ['active','inactive'],
        default : 'active'
    }
})

export const moduleModel = mongoose.model<Module>('Module',moduleSchema);