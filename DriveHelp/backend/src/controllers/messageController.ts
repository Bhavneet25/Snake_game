import { Response } from "express";
import Message from "../models/Message";
import Company from "../models/Company";
import {createMessageSchema} from "../schemas/messageSchema";
import {AuthRequest} from "../middleware/authMiddleware";
export const createMessage = async (req: AuthRequest,res: Response): Promise<void> => {
    const result =
        createMessageSchema.safeParse(
            req.body
        );
    if (!result.success) {
        res.status(400).json({
            errors: result.error.issues
        });
        return;
    }
    const {companyId,text} = result.data;

    // Expiry and active check
    const company = await Company.findById(companyId);
    if (!company) {
        res.status(404).json({
            message: "Company placement drive not found"
        });
        return;
    }
    if (!company.isActive || new Date(company.driveDate) < new Date()) {
        res.status(400).json({
            message: "This discussion room has expired and is read-only"
        });
        return;
    }

    const message =
        await Message.create({
            companyId,
            senderId:
                req.user?.userId,
            text
        });

    res.status(201).json(
        message
    );
};
export const getMessages = async (req: AuthRequest,res: Response): Promise<void> => {
    const messages =
        await Message.find({
            companyId:
                req.params.companyId
        })
        .populate(
            "senderId",
            "name email"
        )
        .sort({
            createdAt: 1
        });

    res.status(200).json(
        messages
    );
};