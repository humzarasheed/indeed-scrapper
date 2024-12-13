import express from "express";
import { pullCode } from "../controllers/webhookController";

const router = express.Router();

router.post("/pull", pullCode);

export default router;
