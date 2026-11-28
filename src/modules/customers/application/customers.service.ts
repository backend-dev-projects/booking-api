import { ApplicationError } from "../../../shared/application/errors/application-error.js";
import type { AuthenticatedUser } from "../../authentication/domain/authenticated-user.model.js";
import type { Customer } from "../domain/customer.model.js";
import { canManageCustomer } from "./policies/customer-access.policy.js";
import type { CustomerRepositoryPort } from "./ports/customers-repository.port.js";
import type { PasswordHashingPort } from "../../../shared/application/ports/password-hashing.port.js";

export class CustomerService {
  constructor(
    private readonly customerRepository: CustomerRepositoryPort,
    private readonly passwordHashing: PasswordHashingPort,
  ) {}

  async findAll(): Promise<Customer[]> {
    return await this.customerRepository.findAll();
  }

  async find(id_customer: string): Promise<Customer> {
    const response = await this.customerRepository.findById(id_customer);

    if (!response) {
      throw new ApplicationError(404, "There is no matching customer.", [
        "id_customer",
      ]);
    }

    return response;
  }

  async insert(full_name: string, email: string, password: string) {
    const password_hash = await this.passwordHashing.hash(password);

    await this.customerRepository.insert(full_name, email, password_hash);
  }

  async update(
    actor: AuthenticatedUser,
    id_customer: string,
    full_name?: string,
    password?: string,
  ) {
    this.assertCanManageCustomer(actor, id_customer);

    const new_password_hash = password
      ? await this.passwordHashing.hash(password)
      : undefined;

    const updated = await this.customerRepository.update(
      id_customer,
      full_name,
      new_password_hash,
    );

    if (!updated) {
      throw new ApplicationError(404, "There is no matching customer.", [
        "id_customer",
      ]);
    }
  }

  async delete(actor: AuthenticatedUser, id_customer: string) {
    this.assertCanManageCustomer(actor, id_customer);
    const deleted = await this.customerRepository.delete(id_customer);

    if (!deleted) {
      throw new ApplicationError(404, "There is no matching customer.", [
        "id_customer",
      ]);
    }
  }

  private assertCanManageCustomer(
    actor: AuthenticatedUser,
    customerId: string,
  ): void {
    if (!canManageCustomer(actor, customerId)) {
      throw new ApplicationError(
        403,
        "You don't have permission to modify this customer.",
        [],
      );
    }
  }
}
