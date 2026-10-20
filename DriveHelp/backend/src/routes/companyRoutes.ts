import express from "express";
import {createCompany,getCompanies,getCompanyById} from "../controllers/companyController";
import authMiddleware from "../middleware/authMiddleware";
const router = express.Router();
router.post( "/",authMiddleware,createCompany);
router.get("/",getCompanies);
router.get("/:id",getCompanyById);
export default router;