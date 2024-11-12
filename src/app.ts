import express from "express";
import companyRoutes from "./routes/companyRoutes";
import profileRoutes from "./routes/profileRoutes";
import userRoutes from "./routes/userRoutes";
import scraperRoutes from "./routes/scraperRoutes";

const app = express();

app.use(express.json());
app.use("/api/companies", companyRoutes);
app.use("/api/profiles", profileRoutes);
app.use("/api/users", userRoutes);
app.use("/api/scraper", scraperRoutes);

export default app;
