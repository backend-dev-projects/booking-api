import type { ConstraintErrorMap } from "../../../../db/postgres/errors.js";

export const customerWriteErrors: ConstraintErrorMap = new Map([
  [
    "23505:users_email_key",
    {
      status: 409,
      message: "A customer with this email already exists.",
      path: ["email"],
    },
  ],
]);
