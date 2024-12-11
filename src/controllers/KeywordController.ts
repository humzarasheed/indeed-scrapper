import { Request, Response } from "express";
import { AppDataSource } from "../config/typeorm.config";
import { Keyword } from "../entities/Keyword";

const keywordRepo = AppDataSource.getRepository(Keyword);

export const createKeyword = async (req: Request, res: Response) => {
  const { name, isActive } = req.body;
  const keyword = keywordRepo.create({ name, isActive });
  await keywordRepo.save(keyword);
  res.status(201).json(keyword);
};

export const getKeywords = async (_: Request, res: Response) => {
  const keywords = await keywordRepo.find();
  res.status(200).json(keywords);
};
