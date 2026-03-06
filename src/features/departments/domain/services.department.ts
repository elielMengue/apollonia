import type { Department, DepartmentRepository } from "./entities.department";

export class DepartmentService {
  private readonly repository: DepartmentRepository;

  constructor(repository: DepartmentRepository) {
    this.repository = repository;
  }

  async createDepartment(department: Department): Promise<Department> {
    const existing = await this.repository.find(department.id);
    if (existing) {
      throw new Error("Department already exists");
    }

    return this.repository.create({
      id: department.id,
      name: department.name,
      description: department.description,
    });
  }

  async updateDepartment(data: Partial<Department>, id: string): Promise<Department | null> {
    const existing = await this.repository.find(id);
    if (!existing) {
      return null;
    }

    const toUpdate: Partial<Department> = {
      name: data.name,
      description: data.description,
    };

    return this.repository.update(toUpdate, existing.id);
  }

  async deleteDepartment(id: string): Promise<boolean> {
    return this.repository.delete(id);
  }

  async findDepartment(id: string): Promise<Department | null> {
    return this.repository.find(id);
  }

  async findAllDepartments(): Promise<Array<Department>> {
    return this.repository.findAll();
  }
}