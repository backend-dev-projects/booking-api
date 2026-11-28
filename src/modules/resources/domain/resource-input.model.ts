export interface CreateResourceInput {
  resource_type_id: number;
  name: string;
  description?: string;
  floor: number;
  capacity: number;
}

export type UpdateResourceInput = Partial<CreateResourceInput>;
