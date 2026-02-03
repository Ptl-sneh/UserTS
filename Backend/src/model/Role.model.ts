import mongoose, { Schema } from "mongoose";
import type { IRole } from '../interfaces/IroleModel.ts';

const roleSchema: Schema<IRole> = new mongoose.Schema<IRole>(
    {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    permissions: [
      {
        type : mongoose.Schema.Types.ObjectId,
        ref : "Module",
        required : true
      }
    ],
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

export const roleModel = mongoose.model<IRole>('Role', roleSchema);