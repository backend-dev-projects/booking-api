import type { ConstraintErrorMap } from "../../../../db/postgres/errors.js";

export const customerDeleteErrors: ConstraintErrorMap = new Map([
  [
    "23503:reservations_user_id_fkey",
    {
      status: 409,
      message: "This user is still referenced by existing reservations.",
      path: ["customer_id"],
    },
  ],
]);
