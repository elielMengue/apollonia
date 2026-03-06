
export type Employee = {
  id: string;
  name: string;
  surname: string;
  department?: string;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
  isActive?: boolean;
};

export interface EmployeeRepository {
  create(credentials: Employee): Promise<Employee>;
  update(data: Partial<Employee>, id: string): Promise<Employee | null>;
  delete(id: string): Promise<boolean>;
  find(id: string): Promise<Employee | null>;
  findall(): Promise<Array<Employee>>;
}

