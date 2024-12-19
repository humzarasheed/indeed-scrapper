import express from "express";
import cors from "cors";
import companyRoutes from "./routes/companyRoutes";
import profileRoutes from "./routes/profileRoutes";
import userRoutes from "./routes/userRoutes";
import scraperRoutes from "./routes/scraperRoutes";
import keywordRoutes from "./routes/keywordRoutes";
import jobRoutes from "./routes/jobRoutes";
import webhookRoutes from "./routes/webhookRoutes";

const app = express();
app.use(cors());

app.use(express.json());
app.use("/api/companies", companyRoutes);
app.use("/api/profiles", profileRoutes);
app.use("/api/users", userRoutes);
app.use("/api/scraper", scraperRoutes);
app.use("/api/keyword", keywordRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/webhook", webhookRoutes);

export default app;
