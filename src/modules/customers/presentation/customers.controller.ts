import type { Request, Response } from "express";
import { CustomerService } from "../application/customers.service.js";
import type { AuthenticatedUser } from "../../authentication/domain/authenticated-user.model.js";

export class CustomerController {
  constructor(private readonly customerService: CustomerService) {}

  async listCustomers(_req: Request, res: Response): Promise<void> {
    const customers = await this.customerService.findAll();

    res.json(customers);
  }

  async createCustomer(_req: Request, res: Response): Promise<void> {
    const { full_name, email, password } = res.locals.input.body;

    await this.customerService.insert(full_name, email, password);

    res.status(201).end();
  }

  async updateCustomer(_req: Request, res: Response): Promise<void> {
    _req.session;
    const { customer_id } = res.locals.input.params;
    const { full_name, password } = res.locals.input.body;

    const actor: AuthenticatedUser = {
      id: _req.session.user_id!,
      role: _req.session.role!,
    };

    await this.customerService.update(actor, customer_id, full_name, password);

    res.status(204).end();
  }

  async deleteCustomer(_req: Request, res: Response): Promise<void> {
    const { customer_id } = res.locals.input.params;

    const actor: AuthenticatedUser = {
      id: _req.session.user_id!,
      role: _req.session.role!,
    };
    await this.customerService.delete(actor, customer_id);

    res.status(204).end();
  }
}
