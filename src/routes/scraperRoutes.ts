import express from "express";
import { triggerScraper } from "../controllers/ScraperController";

const router = express.Router();

router.get("/scrapeJobs", triggerScraper);

export default router;
