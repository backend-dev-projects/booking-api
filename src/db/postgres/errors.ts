import { DatabaseError as PgDatabaseError } from "pg";
import { DatabaseError } from "../../shared/infrastructure/errors/database-error.js";

export type ConstraintErrorKey = `${string}:${string}`;

export interface ConstraintErrorDefinition {
  status: number;
  message: string;
  path?: string[];
}

export type ConstraintErrorMap = ReadonlyMap<
  ConstraintErrorKey,
  ConstraintErrorDefinition
>;

function lookupConstraintError(
  error: unknown,
  mapping: ConstraintErrorMap,
): ConstraintErrorDefinition | undefined {
  if (!(error instanceof PgDatabaseError) || !error.code || !error.constraint) {
    return undefined;
  }

  return mapping.get(`${error.code}:${error.constraint}`);
}

export async function executeWithConstraintMapping<T>(
  operation: () => Promise<T>,
  mapping: ConstraintErrorMap,
): Promise<T> {
  try {
    return await operation();
  } catch (error: unknown) {
    const mapped = lookupConstraintError(error, mapping);

    if (!mapped) {
      throw error;
    }

    throw new DatabaseError(mapped.status, mapped.message, mapped.path ?? []);
  }
}
