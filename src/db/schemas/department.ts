import mongoose, { type Document, type Model } from "mongoose";

export interface DepartmentDocument extends Document {
  id: string;
  name: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date | null;
  isActive: boolean;
}

const departmentSchema = new mongoose.Schema<DepartmentDocument>(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
    },
    description: {
      type: String,
      required: false,
      trim: true,
    },
    deletedAt: {
      type: Date,
      default: null,
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

export const DepartmentModel: Model<DepartmentDocument> =
  mongoose.models.Department ?? mongoose.model<DepartmentDocument>("Department", departmentSchema);