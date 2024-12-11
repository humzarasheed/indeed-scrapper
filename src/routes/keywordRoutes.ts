import express from "express";
import { createKeyword, getKeywords } from "../controllers/KeywordController";

const router = express.Router();

router.get("/", getKeywords);
router.post("/create", createKeyword);

export default router;
