import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { connectToDatabase } from "../db/connection";
import { createEmployeeRouter } from "../features/employees";
import { createDepartmentRouter } from "../features/departments";

const app = express();

app.use(express.json());

app.use("/employees", createEmployeeRouter());
app.use("/departments", createDepartmentRouter());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDir = path.join(__dirname, "..", "frontend");

app.use(express.static(frontendDir));

export async function startServer(port: number | string): Promise<void> {
  await connectToDatabase();

  app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
}

export { app };