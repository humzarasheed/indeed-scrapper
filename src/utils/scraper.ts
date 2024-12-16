import { AppDataSource } from "../config/typeorm.config";
import { Job } from "../entities/Job";
import { Company } from "../entities/Company";
import { Keyword } from "../entities/Keyword";
import { JobLink } from "../entities/JobLink";
import { JobKeyword } from "../entities/JobKeyword";
import { LessThan } from "typeorm";
import puppeteer, { Browser, Page } from "puppeteer";

const BASE_URL = "https://www.indeed.com/";
const SCRAPE_DELAY_MS = 60000;
const JOB_FETCH_WINDOW_HOURS = 24;

const BROWSER_CONFIG = {
  headless: true,
  args: ["--no-sandbox", "--disable-setuid-sandbox"],
};

const HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/87.0.4280.88 Safari/537.36",
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8",
  "Accept-Encoding": "gzip, deflate, br",
  "Accept-Language": "en-US,en;q=0.9",
  Connection: "keep-alive",
  Referer: BASE_URL,
  "Upgrade-Insecure-Requests": "1",
  "Sec-Fetch-Dest": "document",
  "Sec-Fetch-Mode": "navigate",
  "Sec-Fetch-Site": "none",
  "Sec-Fetch-User": "?1",
};

interface JobDetails {
  title: string;
  companyName: string;
  location: string;
  jobApplyLink: string;
  jobMeta: string;
  description: string;
}

async function initBrowser(): Promise<Browser> {
  return await puppeteer.launch(BROWSER_CONFIG);
}

async function initPage(browser: Browser): Promise<Page> {
  const page = await browser.newPage();
  await page.setExtraHTTPHeaders(HEADERS);
  return page;
}

function getRepositories() {
  return {
    company: AppDataSource.getRepository(Company),
    job: AppDataSource.getRepository(Job),
    jobKeyword: AppDataSource.getRepository(JobKeyword),
    keyword: AppDataSource.getRepository(Keyword),
    jobLink: AppDataSource.getRepository(JobLink),
  };
}

async function getAllKeywords(): Promise<string[]> {
  const keywordRepo = getRepositories().keyword;
  const keywords = await keywordRepo.find();
  const additionalKeywords = ['Do Not', 'TS', 'SCI', 'Polygraph', 'DoD 8570', 'Secret Clearance'];
  return [...keywords.map(keyword => keyword.name), ...additionalKeywords];
}

// scrape links
async function fetchJobLinks(startFrom: number = 0): Promise<string[]> {
  const browser = await initBrowser();
  const page = await initPage(browser);

  // to be removed later, using for testing now...
  if(startFrom > 20) {
    return [];
  }

  try {
    const keywordRepo = getRepositories().keyword;
    const keywords = await keywordRepo.find();
    const searchQuery = keywords.map((keyword) => keyword.name).join(" OR ");
    const searchUrl = `${BASE_URL}jobs?q=${searchQuery}&start=${startFrom}&l=United+States&sc=0kf:attr(DSQF7)jt(contract);`;

    await page.goto(searchUrl, { waitUntil: "networkidle2" });

    console.log('page loaded', startFrom, page.content);

    return await page.evaluate(() => 
      Array.from(document.querySelectorAll(".resultContent a.jcs-JobTitle"))
        .map((anchor) => (anchor as HTMLAnchorElement).href)
    );
  } catch (error) {
    console.error("Error fetching job links:", error);
    return [];
  } finally {
    await browser.close();
  }
}

// scrape single job details
async function scrapeJobDetails(url: string): Promise<JobDetails | null> {
  const browser = await initBrowser();
  const page = await initPage(browser);
  const jobId = new URL(url).searchParams.get("jk");

  try {
    await page.goto(`${BASE_URL}viewjob?jk=${jobId}`, { waitUntil: "networkidle2" });

    return await page.evaluate(() => ({
      title: document.querySelector('h1[data-testid="jobsearch-JobInfoHeader-title"] span')?.textContent?.trim() || "",
      companyName: (document.querySelector('div[data-testid="inlineHeader-companyName"] a') as HTMLElement)?.innerText?.trim() || "",
      location: document.querySelector('div[data-testid="inlineHeader-companyLocation"] div')?.textContent?.trim() || "",
      jobApplyLink: document.querySelector("div#applyButtonLinkContainer button")?.getAttribute("href") || document.querySelector("span[data-testid='indeed-apply-widget']")?.getAttribute("data-indeed-apply-joburl") || "",
      jobMeta: document.querySelector("div#salaryInfoAndjobMeta span, div#salaryInfoAndJobType span")?.textContent?.trim() || "",
      description: document.getElementById('jobDescriptionText')?.textContent || "",
    }));
  } catch (error) {
    console.error("Error scraping job details:", error);
    return null;
  } finally {
    await browser.close();
  }
}

async function saveJobDetails(jobData: JobDetails, jobLink: string): Promise<Job> {
  const { company: companyRepo, job: jobRepo, jobKeyword: jobKeywordRepo } = getRepositories();
  
  let company = await companyRepo.findOne({ where: { name: jobData.companyName } });
  if (!company) {
    company = companyRepo.create({ name: jobData.companyName });
    await companyRepo.save(company);
  }

  const job = jobRepo.create({
    ...jobData,
    company,
    jobLink,
  });
  const savedJob = await jobRepo.save(job);

  const keywords = await getAllKeywords();
  const keywordCounts = keywords
    .map(keyword => ({
      keyword,
      count: (jobData.description.match(new RegExp(keyword, 'gi')) || []).length,
      job: savedJob,
    }))
    .filter(item => item.count > 0);

  if (keywordCounts.length > 0) {
    await jobKeywordRepo.save(keywordCounts);
  }

  return savedJob;
}

async function processUnfetchedJobs(): Promise<void> {
  const jobLinkRepo = getRepositories().jobLink;
  const cutoffDate = new Date();
  cutoffDate.setHours(cutoffDate.getHours() - JOB_FETCH_WINDOW_HOURS);
  
  const unfetchedLinks = await jobLinkRepo.find({
    where: {
      created_at: LessThan(cutoffDate),
      isFetched: false
    }
  });

  for (const link of unfetchedLinks) {
    const jobDetails = await scrapeJobDetails(link.link);
    if (jobDetails) {
      await saveJobDetails(jobDetails, link.link);
      link.isFetched = true;
      await jobLinkRepo.save(link);
      await new Promise(resolve => setTimeout(resolve, SCRAPE_DELAY_MS));
    }
  }
}

async function saveJobLinks(links: string[]): Promise<void> {
  const jobLinkRepo = getRepositories().jobLink;
  const linkEntities = links.map(link => ({ link }));
  
  await jobLinkRepo
    .createQueryBuilder()
    .insert()
    .into(JobLink)
    .values(linkEntities)
    .orIgnore()
    .execute();
}

export async function scrapeJobs(): Promise<void> {
  try {

    let startFrom = 0;
    let allJobLinks: string[] = [];
    let currentPageLinks: string[] = [];

    do {
      currentPageLinks = await fetchJobLinks(startFrom) || [];
      console.log('current job links.....', currentPageLinks);
      allJobLinks = allJobLinks.concat(currentPageLinks);
      startFrom += currentPageLinks.length;
      
      if (currentPageLinks.length > 0) {
        await new Promise(resolve => setTimeout(resolve, SCRAPE_DELAY_MS));
      }
    } while (currentPageLinks.length > 0);

    console.log(`Total job links found: ${allJobLinks.length}`);
    await saveJobLinks(allJobLinks);
    console.log('job links saved........');
    await processUnfetchedJobs();
  } catch (error) {
    console.error("Error in scraping process:", error);
  }
}