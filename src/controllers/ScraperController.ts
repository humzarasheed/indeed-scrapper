import { Request, Response } from "express";
import { scrapeJobs } from "../utils/scraper";

export const triggerScraper = async (req: Request, res: Response) => {
  try {
    console.log("Manual scrape job started...");
    await scrapeJobs();
    console.log("Manual scrape job completed.");
    res.status(200).json({ message: "Scraping completed successfully" });
  } catch (error: any) {
    console.error("Error in manual scrape job:", error);
    res.status(500).json({ message: "Scraping failed", error: error.message });
  }
};
