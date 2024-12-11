import express from "express";
import { getJobs } from './../controllers/JobController';

const router = express.Router();

router.get("/", getJobs);

export default router;
