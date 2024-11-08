import 'reflect-metadata';
import { AppDataSource } from './data-source';
import { scrapeJobs } from './scraper';
import cron from 'node-cron';

async function start() {
    await AppDataSource.initialize();
    console.log("Database connection initialized");

    // schedule the scraper to run daily at midnight
    cron.schedule('0 0 * * *', async () => {
        console.log("Starting daily job scraping...");
        await scrapeJobs();
        console.log("Job scraping completed.");
    });
}

start().catch((error) => console.error("Error initializing app:", error));
