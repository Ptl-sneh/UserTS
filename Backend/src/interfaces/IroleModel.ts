import { Document, Types } from "mongoose";

export interface IRole extends Document {
    rolename: string;
    permissions: Types.ObjectId[];
    isDeleted: boolean;
    deletedAt: Date | null;
    status: string;
}