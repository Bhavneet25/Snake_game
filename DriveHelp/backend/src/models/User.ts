import mongoose,{Document, Schema} from "mongoose";
export interface IUser extends Document {
   name: string;
    email: string;
    password: string;
    branch: string;
    year: number;
    role: string;
}

const userSchema = new mongoose.Schema<IUser>(
    {
        name: {
            type: String,
            required: true
        },

        email: {
            type: String,
            required: true,
            unique: true
        },

        password: {
            type: String,
            required: true
        },

        branch: {
            type: String,
            default: ""
        },

        year: {
            type: Number,
            default: 0
        },

        role: {
            type: String,
            default: "student"
        }
    },
    {
        timestamps: true
    }
);
const User = mongoose.model<IUser>(
      "User",
    userSchema
)
export default User;