import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";
import express from "express";

import { config, corsOptions } from "@config";
import { errorMiddleware, serverErrorMiddleware } from "@middlewares";
import { shutdownServices, startServices } from "@plugins";
import { orderRoutes } from "@routes";

const app = express();
const PORT = config.port;

dotenv.config();

app.use(express.json());
app.use(cookieParser());
app.use(cors(corsOptions));

app.use("", orderRoutes);

app.use(errorMiddleware);
app.use(serverErrorMiddleware);

async function startServer() {
  try {
    await startServices();

    const server = app.listen(PORT, () => {
      console.log("🚀 Products Service is running on http://localhost:" + PORT);
    });

    const graceful = async (): Promise<void> => {
      console.log("Shutting down...");
      server.close();
      await shutdownServices();
      process.exit(0);
    };

    process.on("SIGINT", () => {
      graceful().catch((err) => console.error(err));
    });
    process.on("SIGTERM", () => {
      graceful().catch((err) => console.error(err));
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();
