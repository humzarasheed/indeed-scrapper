import cron from "node-cron";
import { scrapeJobs } from "../utils/scraper";

cron.schedule("0 0 * * *", async () => {
  console.log("Starting scheduled scrape job...");
  await scrapeJobs();
  console.log("Scheduled scrape job completed.");
});

