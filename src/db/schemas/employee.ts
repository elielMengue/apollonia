import mongoose, { type Document, type Model } from "mongoose";

export interface EmployeeDocument extends Document {
  id: string;
  name: string;
  surname: string;
  department?: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date | null;
  isActive: boolean;
}

const employeeSchema = new mongoose.Schema<EmployeeDocument>(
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
      minlength: 3,
      trim: true,
    },
    surname: {
      type: String,
      required: true,
      minlength: 3,
      trim: true,
    },
    department: {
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

export const EmployeeModel: Model<EmployeeDocument> =
  mongoose.models.Employee ?? mongoose.model<EmployeeDocument>("Employee", employeeSchema);

