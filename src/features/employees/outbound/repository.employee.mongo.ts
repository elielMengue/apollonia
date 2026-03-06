import { EmployeeModel } from "../../../db/schemas/employee";
import type { Employee, EmployeeRepository } from "../domain/entities";

function toDomain(employee: any): Employee {
  if (!employee) {
    return employee;
  }

  return {
    id: employee.id,
    name: employee.name,
    surname: employee.surname,
    department: employee.department,
    createdAt: employee.createdAt,
    updatedAt: employee.updatedAt,
    deletedAt: employee.deletedAt ?? null,
    isActive: employee.isActive,
  };
}

export class MongoEmployeeRepository implements EmployeeRepository {
  async create(credentials: Employee): Promise<Employee> {
    const created = await EmployeeModel.create({
      id: credentials.id,
      name: credentials.name,
      surname: credentials.surname,
      department: credentials.department,
    });

    return toDomain(created);
  }

  async update(data: Partial<Employee>, id: string): Promise<Employee | null> {
    const updated = await EmployeeModel.findOneAndUpdate(
      { id, deletedAt: null },
      {
        $set: {
          ...(data.name && { name: data.name }),
          ...(data.surname && { surname: data.surname }),
          ...(data.department && { department: data.department }),
        },
      },
      { new: true },
    );

    if (!updated) {
      return null;
    }

    return toDomain(updated);
  }

  async delete(id: string): Promise<boolean> {
    const result = await EmployeeModel.updateOne(
      { id, deletedAt: null },
      { $set: { deletedAt: new Date(), isActive: false } },
    );

    return result.matchedCount > 0;
  }

  async find(id: string): Promise<Employee | null> {
    const found = await EmployeeModel.findOne({ id, deletedAt: null });
    if (!found) {
      return null;
    }

    return toDomain(found);
  }

  async findall(): Promise<Array<Employee>> {
    const employees = await EmployeeModel.find({ deletedAt: null }).sort({ createdAt: 1 });
    return employees.map(toDomain);
  }
}

