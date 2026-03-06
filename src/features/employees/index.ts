import type { Router } from "express";
import { EmployeeService } from "./domain/services.employee";
import { MongoEmployeeRepository } from "./outbound/repository.employee.mongo";
import { EmployeeController } from "./inbound/controller.employee";
import { MongoDepartmentRepository } from "../departments/outbound/repository.department.mongo";

export function createEmployeeRouter(): Router {
  const repository = new MongoEmployeeRepository();
  const departmentRepository = new MongoDepartmentRepository();
  const service = new EmployeeService(repository, departmentRepository);

  return EmployeeController(service);
}

