import type {
  CreateResourceInput,
  UpdateResourceInput,
} from "../../domain/resource-input.model.js";
import type { Resource } from "../../domain/resource.model.js";

export interface ResourceRepositoryPort {
  filter(resource_type_id?: number, capacity?: number): Promise<Resource[]>;
  findById(resource_id: number): Promise<Resource | undefined>;
  insert(resourceInput: CreateResourceInput): Promise<boolean>;
  update(resource_id: number, changes: UpdateResourceInput): Promise<boolean>;
  delete(resource_id: number): Promise<boolean>;
}
