import { z } from "zod";
export const createMessageSchema =
    z.object({
        companyId: z.string().length(24, "Invalid company id"),
        text: z.string().min(1).max(500)
    });