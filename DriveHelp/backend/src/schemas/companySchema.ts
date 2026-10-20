import { z } from "zod";
export const createCompanySchema = z.object({
    companyName: z.string().min(2),
    package: z.string().min(1),
    eligibility: z.string().min(1),
    driveDate: z.string(),
    registrationLink: z.url(),
    description: z.string()
});