import type { DbClient } from "../../../../db/db-client.js";
import type { Resource } from "../../domain/resource.model.js";
import { executeWithConstraintMapping } from "../../../../db/postgres/errors.js";
import { resourceWriteErrors } from "../errors/resource-write.error.js";
import { resourceDeleteErrors } from "../errors/resource-delete.error.js";
import type { ResourceRepositoryPort } from "../../application/ports/resources-repository.port.js";
import type {
  CreateResourceInput,
  UpdateResourceInput,
} from "../../domain/resource-input.model.js";

export class PostgresResourceRepository implements ResourceRepositoryPort {
  constructor(private readonly db: DbClient) {}

  async filter(
    resource_type_id?: number,
    capacity?: number,
  ): Promise<Resource[]> {
    const result = await this.db.query<Resource>(
      `
    SELECT r.id, r.resource_type_id, r.name, 
           r.description, r.floor, r.capacity, 
           rt.booking_mode
          FROM resources AS r
      JOIN resource_types AS rt ON rt.id = r.resource_type_id
          WHERE (rt.id = $1 OR $1 IS NULL)
           AND  (r.capacity >= $2 OR $2 IS NULL)
          ORDER BY r.id
  `,
      [resource_type_id ?? null, capacity ?? null],
    );

    return result.rows;
  }

  async findById(resource_id: number): Promise<Resource | undefined> {
    const result = await this.db.query<Resource>(
      `
    SELECT r.id, r.resource_type_id, r.name, 
           r.description, r.floor, r.capacity, 
           rt.booking_mode
          FROM resources AS r
      JOIN resource_types AS rt ON rt.id = r.resource_type_id
        WHERE r.id = $1
  `,
      [resource_id],
    );

    return result.rows[0];
  }

  async findForUpdate(resource_id: number): Promise<Resource | undefined> {
    const result = await this.db.query<Resource>(
      `
    SELECT r.id, r.resource_type_id, r.name, 
           r.description, r.floor, r.capacity, 
           rt.booking_mode
          FROM resources AS r
      JOIN resource_types AS rt ON rt.id = r.resource_type_id
        WHERE r.id = $1
        FOR UPDATE OF r
  `,
      [resource_id],
    );

    return result.rows[0];
  }

  async insert(resourceInput: CreateResourceInput) {
    const { resource_type_id, name, description, floor, capacity } =
      resourceInput;

    const result = await executeWithConstraintMapping(
      () =>
        this.db.query(
          `
        INSERT INTO resources(resource_type_id, name, description, floor, capacity)
	         VALUES ($1, $2, $3, $4, $5);
        `,
          [resource_type_id, name, description, floor, capacity],
        ),
      resourceWriteErrors,
    );

    return result.rowCount > 0;
  }

  async update(resource_id: number, changes: UpdateResourceInput) {
    const { resource_type_id, name, description, floor, capacity } = changes;

    const result = await executeWithConstraintMapping(
      () =>
        this.db.query(
          `
          UPDATE resources
              SET resource_type_id = COALESCE($1, resource_type_id),
                  name             = COALESCE($2, name),
                  description      = COALESCE($3, description),
                  floor            = COALESCE($4, floor),
                  capacity         = COALESCE($5, capacity)
            WHERE id=$6
        `,
          [resource_type_id, name, description, floor, capacity, resource_id],
        ),
      resourceWriteErrors,
    );

    return result.rowCount > 0;
  }

  async delete(resource_id: number) {
    const result = await executeWithConstraintMapping(
      () =>
        this.db.query(
          `
          DELETE FROM resources WHERE id=$1
        `,
          [resource_id],
        ),
      resourceDeleteErrors,
    );

    return result.rowCount > 0;
  }
}
