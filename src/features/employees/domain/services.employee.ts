import type { Employee, EmployeeRepository } from "./entities";
import type { DepartmentRepository } from "../../departments/domain/entities.department";

export class EmployeeService {
  private readonly repository: EmployeeRepository;
  private readonly departmentRepository?: DepartmentRepository;

  constructor(repository: EmployeeRepository, departmentRepository?: DepartmentRepository) {
    this.repository = repository;
    this.departmentRepository = departmentRepository;
  }

  async createEmployee(employee: Employee): Promise<Employee> {
    const existing = await this.repository.find(employee.id);
    if (existing) {
      throw new Error("Employee already exists");
    }

    if (employee.department && this.departmentRepository) {
      const department = await this.departmentRepository.find(employee.department);
      if (!department) {
        throw new Error("Department does not exist");
      }
    }

    const newEmployee: Employee = {
      id: employee.id,
      name: employee.name,
      surname: employee.surname,
      department: employee.department,
    };

    const createdEmployee = await this.repository.create(newEmployee);

    return createdEmployee;
  }

  async updateEmployee(data: Partial<Employee>, id: string): Promise<Employee | null> {
    const existing = await this.repository.find(id);
    if (!existing) {
      return null;
    }

    if (data.department && this.departmentRepository) {
      const department = await this.departmentRepository.find(data.department);
      if (!department) {
        throw new Error("Department does not exist");
      }
    }

    const updateEmployee: Partial<Employee> = {
      name: data.name,
      surname: data.surname,
      department: data.department,
    };

    const updatedEmployee = await this.repository.update(updateEmployee, existing.id);

    return updatedEmployee;
  }

  async deleteEmployee(id: string): Promise<boolean> {
    return this.repository.delete(id);
  }

  async findEmployee(id: string): Promise<Employee | null> {
    return this.repository.find(id);
  }

  async findAllEmployees(): Promise<Array<Employee>> {
    return this.repository.findall();
  }
}

