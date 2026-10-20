import mongoose, { Document } from "mongoose";
export interface IMessage extends Document {
    companyId: mongoose.Types.ObjectId;
    senderId: mongoose.Types.ObjectId;
    text: string;
}

const messageSchema = new mongoose.Schema<IMessage>(
    {
        companyId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Company",
            required: true
        },
        senderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        text: {
            type: String,
            required: true
        }
    },
    {
        timestamps: true
    }
);

const Message = mongoose.model<IMessage>(
    "Message",
    messageSchema
);

export default Message;