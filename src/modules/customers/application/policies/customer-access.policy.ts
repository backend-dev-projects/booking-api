import { Role } from "../../../authentication/domain/enums/roles.enum.js";
import type { AuthenticatedUser } from "../../../authentication/domain/authenticated-user.model.js";

export function canManageCustomer(
  actor: AuthenticatedUser,
  customerId: string,
): boolean {
  return actor.role === Role.ADMIN || actor.id === customerId;
}
