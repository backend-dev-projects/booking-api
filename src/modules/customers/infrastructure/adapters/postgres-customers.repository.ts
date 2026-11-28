import type { CustomerRepositoryPort } from "../../application/ports/customers-repository.port.js";
import type { DbClient } from "../../../../db/db-client.js";
import { executeWithConstraintMapping } from "../../../../db/postgres/errors.js";
import type { Customer } from "../../domain/customer.model.js";
import { customerWriteErrors } from "../postgres-errors/customer-write.error.js";
import { customerDeleteErrors } from "../postgres-errors/customer-delete.error.js";

export class PostgresCustomerRepository implements CustomerRepositoryPort {
  constructor(private readonly db: DbClient) {}

  async findAll(): Promise<Customer[]> {
    const result = await this.db.query<Customer>(
      `
    SELECT id, full_name, email
	    FROM users
     ORDER BY id
  `,
    );

    return result.rows;
  }

  async findById(customer_id: string): Promise<Customer | undefined> {
    const result = await this.db.query<Customer>(
      `
      SELECT id, full_name, email
	      FROM users
       WHERE id=$1
    `,
      [customer_id],
    );

    return result.rows[0];
  }

  async insert(
    full_name: string,
    email: string,
    password_hash: string,
  ): Promise<boolean> {
    const result = await executeWithConstraintMapping(
      () =>
        this.db.query(
          `
      INSERT INTO users(full_name, email, password_hash)
             VALUES ($1, $2, $3);
    `,
          [full_name, email, password_hash],
        ),
      customerWriteErrors,
    );
    return result.rowCount > 0;
  }

  async update(
    customer_id: string,
    full_name: string | undefined,
    password_hash: string | undefined,
  ): Promise<boolean> {
    const result = await executeWithConstraintMapping(
      () =>
        this.db.query(
          `
          UPDATE users
            SET full_name     = COALESCE($1, full_name),
                password_hash = COALESCE($2, password_hash)
          WHERE id=$3
          `,
          [full_name, password_hash, customer_id],
        ),
      customerWriteErrors,
    );
    return result.rowCount > 0;
  }

  async delete(customer_id: string): Promise<boolean> {
    const result = await executeWithConstraintMapping(
      () =>
        this.db.query(
          `
        DELETE FROM users WHERE id=$1
        `,
          [customer_id],
        ),
      customerDeleteErrors,
    );
    return result.rowCount > 0;
  }
}
