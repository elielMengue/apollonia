import type { Router } from "express";
import { DepartmentService } from "./domain/services.department";
import { MongoDepartmentRepository } from "./outbound/repository.department.mongo";
import { DepartmentController } from "./inbound/controller.department";

export function createDepartmentRouter(): Router {
  const repository = new MongoDepartmentRepository();
  const service = new DepartmentService(repository);

  return DepartmentController(service);
}

