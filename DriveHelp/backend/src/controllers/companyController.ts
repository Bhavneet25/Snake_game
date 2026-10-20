import { Request, Response } from "express";
import Company from "../models/Company";
import Message from "../models/Message";
import { createCompanySchema } from "../schemas/companySchema";
export const createCompany = async (req: Request, res: Response): Promise<void> => {
    const result = createCompanySchema.safeParse(
        req.body
    );
    if (!result.success) {
        res.status(400).json({
            errors: result.error.issues
        });
        return;
    }
    const company =
        await Company.create(
            result.data
        );

    res.status(201).json(company);

}
export const getCompanies = async (req: Request,res: Response): Promise<void> => {
    const expiredCompanies = await Company.find({ driveDate: { $lt: new Date() } }, "_id");
    const expiredIds = expiredCompanies.map(c => c._id);

    if (expiredIds.length > 0) {
        await Message.deleteMany({ companyId: { $in: expiredIds } });
        await Company.deleteMany({ _id: { $in: expiredIds } });
    }

    const companies = await Company.find();
    res.status(200).json(companies);
};
export const getCompanyById = async (req: Request, res: Response): Promise<void> => {
    const company = await Company.findById(req.params.id);

    if (!company) {
        res.status(404).json({
            message: "Company not found"
        });
        return;
    }

    if (new Date(company.driveDate) < new Date()) {
        await Message.deleteMany({ companyId: company._id });
        await Company.findByIdAndDelete(company._id);

        res.status(404).json({
            message: "Company not found"
        });
        return;
    }

    res.status(200).json(
        company
    );
};