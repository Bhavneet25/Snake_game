import mongoose, { Document } from "mongoose";

export interface ICompany extends Document {
    companyName: string;
    package: string;
    eligibility: string;
    driveDate: Date;
    registrationLink: string;
    description: string;
   isActive: boolean;
}

const companySchema = new mongoose.Schema<ICompany>(
    {
        companyName: {
            type: String,
            required: true,
            unique: true
        },

        package: {
            type: String,
            required: true
        },

        eligibility: {
            type: String,
            required: true
        },

        driveDate: {
            type: Date,
            required: true
        },

        registrationLink: {
            type: String,
            required: true
        },

        description: {
            type: String,
            default: ""
        },
        isActive: {
          type: Boolean,
        default: true
        }
    },
    {
        timestamps: true
    }
);

const Company = mongoose.model<ICompany>(
    "Company",
    companySchema
);

export default Company;