import { Router, type Request, type Response } from "express";
import { z } from "zod";
import { DepartmentService } from "../domain/services.department";
import type { Department } from "../domain/entities.department";

const departmentSchema = z.object({
  id: z.string(),
  name: z.string().min(3),
  description: z.string().optional(),
});

export function DepartmentController(service: DepartmentService) {
  const router = Router();

  router.get("/", async (_req: Request, res: Response) => {
    try {
      const departments = await service.findAllDepartments();
      return res.status(200).json(departments);
    } catch (err) {
      return res.status(500).json({ error: err instanceof Error ? err.message : "Unknown error" });
    }
  });

  router.post("/", async (req: Request, res: Response) => {
    try {
      const parsed = departmentSchema.safeParse(req.body);

      if (!parsed.success) {
        const errorMessage = parsed.error.issues.map((e) => `${e.message}`);
        return res.status(400).json({ error: errorMessage });
      }

      const department: Department = {
        id: parsed.data.id,
        name: parsed.data.name,
        description: parsed.data.description,
      };

      const created = await service.createDepartment(department);
      return res.status(201).json(created);
    } catch (err) {
      return res.status(500).json({ error: err instanceof Error ? err.message : "Internal Server Error" });
    }
  });

  router.put("/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      const parsed = departmentSchema.partial().safeParse(req.body);
      if (!parsed.success) {
        const errorMessage = parsed.error.issues.map((e) => `${e.message}`);
        return res.status(400).json({ error: errorMessage });
      }

      const existing = await service.findDepartment(id);
      if (!existing) {
        return res.status(404).json({ error: "Department not found" });
      }

      const updated = await service.updateDepartment(parsed.data, id);
      if (!updated) {
        return res.status(500).json({ error: "Unable to update department" });
      }

      return res.status(200).json(updated);
    } catch (err) {
      if (err instanceof Error) {
        return res.status(401).json({ err: err.message });
      }

      return res.status(500).json({ err: "Internal Server Error" });
    }
  });

  router.delete("/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const success = await service.deleteDepartment(id as string);

      if (!success) {
        return res.status(404).json({ error: "Department not found" });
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

