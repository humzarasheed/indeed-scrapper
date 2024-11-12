import { AppDataSource } from "../config/typeorm.config";
import { Job } from "../entities/Job";
import { Company } from "../entities/Company";
import puppeteer from "puppeteer";

const BASE_URL = "https://www.indeed.com/";

async function fetchJobs(pageNum: number = 0) {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();

  await page.setExtraHTTPHeaders({
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/87.0.4280.88 Safari/537.36",
    Accept:
      "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8",
    "Accept-Encoding": "gzip, deflate, br",
    "Accept-Language": "en-US,en;q=0.9",
    Connection: "keep-alive",
    Referer: BASE_URL,
    "Upgrade-Insecure-Requests": "1",
    "Sec-Fetch-Dest": "document",
    "Sec-Fetch-Mode": "navigate",
    "Sec-Fetch-Site": "none",
    "Sec-Fetch-User": "?1",
  });

  try {
    await page.goto(`${BASE_URL}jobs?q=software+developer&start=${pageNum}`, {
      waitUntil: "networkidle2",
    });
    console.log("Page loaded", pageNum);

    const jobLinks: string[] = await page.evaluate(() => {
      const links = Array.from(
        document.querySelectorAll(".resultContent a.jcs-JobTitle")
      ).map((anchor) => (anchor as HTMLAnchorElement).href);
      return links;
    });

    return jobLinks;
  } catch (error) {
    console.error("Error during scraping:", error);
  } finally {
    await browser.close();
  }
}

async function fetchJobDetails(url: string) {
  const browser = await puppeteer.launch({
    headless: true,
    args: ["--proxy-server=socks5://82.196.11.105:1080", '--no-sandbox', '--disable-setuid-sandbox'],
  });
  const page = await browser.newPage();

  await page.setExtraHTTPHeaders({
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/87.0.4280.88 Safari/537.36",
    Accept:
      "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8",
    "Accept-Encoding": "gzip, deflate, br",
    "Accept-Language": "en-US,en;q=0.9",
    Connection: "keep-alive",
    Referer: BASE_URL,
    "Upgrade-Insecure-Requests": "1",
    "Sec-Fetch-Dest": "document",
    "Sec-Fetch-Mode": "navigate",
    "Sec-Fetch-Site": "none",
    "Sec-Fetch-User": "?1",
  });

  try {
    await page.goto(url, { waitUntil: "networkidle2" });
    const pageContent = await page.content();
    // console.log('pageContent........', pageContent);

    const jobDetails = await page.evaluate(() => {
      const title =
        document
          .querySelector('h1 span[data-testid="jobsearch-JobInfoHeader-title"]')
          ?.textContent?.trim() || "";
      const companyName =
        document
          .querySelector('div[data-testid="inlineHeader-companyName"] a')
          ?.textContent?.trim() || "";
      const location =
        document
          .querySelector('div[data-testid="inlineHeader-companyLocation"] div')
          ?.textContent?.trim() || "";
      const jobApplyLink =
        document
          .querySelector("div#applyButtonLinkContainer a")
          ?.getAttribute("href") || "";
      const salary =
        document
          .querySelector("div#salaryInfoAndJobType span")
          ?.textContent?.trim() || "";
      const description = Array.from(
        document.querySelectorAll("div#jobDescriptionText p")
      )
        .map((p) => p.textContent?.trim() || "")
        .join("\n");

      return {
        title,
        companyName,
        location,
        jobApplyLink,
        salary,
        description,
      };
    });

    return jobDetails;
  } catch (error) {
    console.error("Error during scraping:", error);
  } finally {
    await browser.close();
  }
}

async function saveJob(jobData: any) {
  const { title, companyName, location, jobApplyLink, salary, description } =
    jobData;
  const companyRepo = AppDataSource.getRepository(Company);
  const jobRepo = AppDataSource.getRepository(Job);

  let company = await companyRepo.findOne({ where: { name: companyName } });
  if (!company) {
    company = companyRepo.create({ name: companyName });
    await companyRepo.save(company);
  }

  const job = jobRepo.create({
    title,
    location,
    description,
    company,
    salary,
    jobApplyLink,
  });

  await jobRepo.save(job);
}

export async function scrapeJobs() {
  await AppDataSource.initialize();

  for (let page = 0; page < 1; page++) {
    const jobLinks = await fetchJobs(page);
    console.log("jobLinks.....", jobLinks);
    if (jobLinks && jobLinks.length > 0) {
      for (const link of jobLinks) {
        const jobData = await fetchJobDetails(link);
        // console.log('job details leaded....', jobData);
        await saveJob(jobData);
        return;
      }
    }
  }

  await AppDataSource.destroy();
}