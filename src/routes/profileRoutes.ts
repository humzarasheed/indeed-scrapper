import express from "express";
import { createProfile, getProfiles } from "../controllers/ProfileController";

const router = express.Router();

router.post("/create", createProfile);
router.get("/", getProfiles);

export default router;
