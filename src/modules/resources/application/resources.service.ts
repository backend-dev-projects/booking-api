import type {
  CreateResourceInput,
  UpdateResourceInput,
} from "../domain/resource-input.model.js";
import type { Resource } from "../domain/resource.model.js";
import type { ResourceRepositoryPort } from "./ports/resources-repository.port.js";

export class ResourceService {
  constructor(private readonly resourcesRepository: ResourceRepositoryPort) {}

  async findAll(
    resource_type_id?: number,
    capacity?: number,
  ): Promise<Resource[]> {
    return await this.resourcesRepository.filter(resource_type_id, capacity);
  }

  async findById(resource_id: number): Promise<Resource | undefined> {
    return await this.resourcesRepository.findById(resource_id);
  }

  async insert(resourceInput: CreateResourceInput) {
    await this.resourcesRepository.insert(resourceInput);
  }

  async update(resource_id: number, changes: UpdateResourceInput) {
    await this.resourcesRepository.update(resource_id, changes);
  }

  async delete(resource_id: number) {
    await this.resourcesRepository.delete(resource_id);
  }
}
