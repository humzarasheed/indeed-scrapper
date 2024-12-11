import { AppDataSource } from "./config/typeorm.config";
import app from "./app";
// import "./jobs/dailyScrapeJob";
import os from "os";

const PORT = 3000;

AppDataSource.initialize()
  .then(() => {
    console.log("Data Source has been initialized!");

    app.listen(PORT, () => {
        const interfaces = os.networkInterfaces();
      const host = interfaces["lo"]?.[0]?.address || "localhost"; // fallback to localhost if not found
      
      console.log(`Server is running at http://${host}:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Error during Data Source initialization:", err);
  });
