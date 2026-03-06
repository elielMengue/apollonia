import { Router, type Request, type Response } from "express";
import { EmployeeService } from "../domain/services.employee";
import { type Employee } from "../domain/entities";
import { z } from "zod";

const employeeSchema = z.object({
  id: z.string(),
  name: z.string().min(3),
  surname: z.string().min(3),
  department: z.string().optional(),
});

export function EmployeeController(service: EmployeeService) {
  const router = Router();

  router.get("/", async (_req: Request, res: Response) => {
    try {
      const employees = await service.findAllEmployees();
      return res.status(200).json(employees);
    } catch (err) {
      return res.status(500).json({ error: err instanceof Error ? err.message : "Unknown error" });
    }
  });

  router.post("/", async (req: Request, res: Response) => {
    try {
      const request = req.body;
      const parsedRequest = employeeSchema.safeParse(request);

      if (!parsedRequest.success) {
        const errorMessage = parsedRequest.error.issues.map((e) => `${e.message}`);
        return res.status(400).json({ error: errorMessage });
      }

      const newEmployee: Employee = {
        id: parsedRequest.data.id,
        name: parsedRequest.data.name,
        surname: parsedRequest.data.surname,
        department: parsedRequest.data.department,
      };

      const created = await service.createEmployee(newEmployee);
      return res.status(201).json(created);
    } catch (err) {
      if (err instanceof Error && err.message === "Department does not exist") {
        return res.status(400).json({ error: err.message });
      }

      return res.status(500).json({ error: err instanceof Error ? err.message : "Internal Server Error" });
    }
  });

  router.put("/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const request = req.body;

      const parsed = employeeSchema.partial().safeParse(request);

      if (!parsed.success) {
        const errorMessage = parsed.error.issues.map((e) => `${e.message}`);
        return res.status(400).json({ error: errorMessage });
      }

      const existing = await service.findEmployee(id as string);
      if (!existing) {
        return res.status(404).json({ error: "User not found" });
      }

      const result = await service.updateEmployee(parsed.data, id as string);
      if (!result) {
        return res.status(500).json({ error: "Unable to update employee" });
      }

      return res.status(200).json(result);
    } catch (err) {
      if (err instanceof Error && err.message === "Department does not exist") {
        return res.status(400).json({ error: err.message });
      }

      if (err instanceof Error) {
        return res.status(401).json({ err: err.message });
      }

      return res.status(500).json({ err: "Internal Server Error" });
    }
  });

  router.delete("/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const success = await service.deleteEmployee(id as string);

      if (!success) {
        return res.status(404).json({ error: "User not found" });
      }
      return res.sendStatus(204);
    } catch (err) {
      if (err instanceof Error) {
        return res.status(401).json({ err: err.message });
      }

      return res.status(500).json({ err: "Internal server error" });
    }
  });

  return router;
}

