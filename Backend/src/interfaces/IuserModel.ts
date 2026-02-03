import { Document, Types } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  status: string;
  roles: Types.ObjectId[];
  hobbies: string[];
  isDeleted: boolean;
  deletedAt: Date | null;
}