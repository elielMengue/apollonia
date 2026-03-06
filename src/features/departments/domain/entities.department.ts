export type Department = {
  id: string;
  name: string;
  description?: string;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
  isActive?: boolean;
};

export interface DepartmentRepository {
  create(data: Department): Promise<Department>;
  update(data: Partial<Department>, id: string): Promise<Department | null>;
  delete(id: string): Promise<boolean>;
  find(id: string): Promise<Department | null>;
  findAll(): Promise<Array<Department>>;
}

