import express from "express";
const router = express.Router();
import companyController from "../controller/company.js";

router.post("/", companyController.createCompany);

export default router;