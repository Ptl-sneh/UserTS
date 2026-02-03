import { Document, Types } from "mongoose";

export interface IRole extends Document {
  name: string;
  permissions: Types.ObjectId[];
  isDeleted: boolean;
  deletedAt: Date | null;
  status: string;
}