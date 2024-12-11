import { Request, Response } from "express";
import { scrapeJobs } from "../utils/scraper";

export const triggerScraper = async (req: Request, res: Response) => {
  try {
    console.log("Scrape job started...");
    await scrapeJobs();
    console.log("Scrape job completed.");
    res.status(200).json({ message: "Scraping completed successfully" });
  } catch (error: any) {
    console.error("Error in scraping data:", error);
    res.status(500).json({ message: "Scraping failed", error: error.message });
  }
};
