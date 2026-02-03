import mongoose, { Schema } from 'mongoose';
import type { IModule } from '../interfaces/ImoduleModel.ts';

const moduleSchema: Schema<IModule> = new mongoose.Schema<IModule>(
    {
        moduleName: {
            type: String,
            required: true,
            trim: true
        },
        actions: {
            type: String,
            required: true,
            trim: true
        },
        isActive: {
            type: Boolean,
            default: true
        }
    },
    { timestamps: true }
);

export const moduleModel = mongoose.model<IModule>('Module', moduleSchema);