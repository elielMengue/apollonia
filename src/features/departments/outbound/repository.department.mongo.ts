import { DepartmentModel } from "../../../db/schemas/department";
import type { Department, DepartmentRepository } from "../domain/entities.department";

function toDomain(doc: any): Department {
  if (!doc) {
    return doc;
  }

  return {
    id: doc.id,
    name: doc.name,
    description: doc.description,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
    deletedAt: doc.deletedAt ?? null,
    isActive: doc.isActive,
  };
}

export class MongoDepartmentRepository implements DepartmentRepository {
  async create(data: Department): Promise<Department> {
    const created = await DepartmentModel.create({
      id: data.id,
      name: data.name,
      description: data.description,
    });

    return toDomain(created);
  }

  async update(data: Partial<Department>, id: string): Promise<Department | null> {
    const updated = await DepartmentModel.findOneAndUpdate(
      { id, deletedAt: null },
      {
        $set: {
          ...(data.name && { name: data.name }),
          ...(data.description && { description: data.description }),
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
    const result = await DepartmentModel.updateOne(
      { id, deletedAt: null },
      { $set: { deletedAt: new Date(), isActive: false } },
    );

    return result.matchedCount > 0;
  }

  async find(id: string): Promise<Department | null> {
    const found = await DepartmentModel.findOne({ id, deletedAt: null });
    if (!found) {
      return null;
    }

    return toDomain(found);
  }

  async findAll(): Promise<Array<Department>> {
    const departments = await DepartmentModel.find({ deletedAt: null }).sort({ createdAt: 1 });
    return departments.map(toDomain);
  }
}

