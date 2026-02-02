import mongoose, {Schema ,model} from 'mongoose';
import type {IModule} from '@/interfaces/ImoduleModel.ts';

const moduleSchema : Schema<IModule> = new mongoose.Schema<IModule>({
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

export const moduleModel = mongoose.model<IModule>('Module',moduleSchema);