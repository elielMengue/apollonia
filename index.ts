import dotenv from "dotenv";
import { startServer } from "./src/app/server";

dotenv.config();

const port = process.env.PORT ?? 3000;

startServer(port).catch((error) => {
  console.error("Failed to start server", error);
  process.exit(1);
});
