import express from "express";
import { createCompany, getCompanies } from "../controllers/CompanyController";

const router = express.Router();

router.post("/create", createCompany);
router.get("/", getCompanies);

export default router;
