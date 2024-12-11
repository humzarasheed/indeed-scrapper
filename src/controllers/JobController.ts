import { Request, Response } from "express";
import { AppDataSource } from "../config/typeorm.config";
import { Job } from "../entities/Job";

const jobRepo = AppDataSource.getRepository(Job);

export const getJobs = async (_: Request, res: Response) => {
  const jobs = await jobRepo.find({
    relations: ['company', 'keywords'],
  });
  res.status(200).json(jobs);
};
