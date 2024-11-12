import { Request, Response } from "express";
import { AppDataSource } from "../config/typeorm.config";
import { InternalCompany } from "../entities/InternalCompany";

const companyRepo = AppDataSource.getRepository(InternalCompany);

export const createCompany = async (req: Request, res: Response) => {
  const { name } = req.body;
  const company = companyRepo.create({ name });
  await companyRepo.save(company);
  res.status(201).json(company);
};

export const getCompanies = async (_: Request, res: Response) => {
  const companies = await companyRepo.find();
  res.status(200).json(companies);
};
