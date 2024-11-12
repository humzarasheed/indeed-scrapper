import { Request, Response } from "express";
import { AppDataSource } from "../config/typeorm.config";
import { User } from "../entities/User";
import { InternalCompany } from "../entities/InternalCompany";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import asyncHandler from "express-async-handler";

const userRepo = AppDataSource.getRepository(User);
const companyRepo = AppDataSource.getRepository(InternalCompany);

export const registerUser = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { name, email, password, role, companyId } = req.body;
  
  const company = await companyRepo.findOneBy({ id: companyId });
  if (!company) {
    res.status(404).json({ message: "Company not found" });
    return;
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = userRepo.create({ name, email, password: hashedPassword, role, company });
  await userRepo.save(user);

  res.status(201).json(user);
});

export const loginUser = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body;
  const user = await userRepo.findOneBy({ email });

  // Verify user and password
  if (!user || !(await bcrypt.compare(password, user.password))) {
    res.status(401).json({ message: "Invalid credentials" });
    return;
  }

  const token = jwt.sign({ userId: user.id, role: user.role }, "your_jwt_secret", { expiresIn: "1h" });
  res.status(200).json({ token });
});
