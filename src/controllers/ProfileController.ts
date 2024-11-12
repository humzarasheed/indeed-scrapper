import { Request, Response } from "express";
import { AppDataSource } from "../config/typeorm.config";
import { Profile } from "../entities/Profile";

const profileRepo = AppDataSource.getRepository(Profile);

export const createProfile = async (req: Request, res: Response) => {
  const { name, email, resume } = req.body;
  const profile = profileRepo.create({ name, email, resume });
  await profileRepo.save(profile);
  res.status(201).json(profile);
};

export const getProfiles = async (_: Request, res: Response) => {
  const profiles = await profileRepo.find();
  res.status(200).json(profiles);
};
