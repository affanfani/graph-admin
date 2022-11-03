import { BaseModel } from './base-model';

export enum RequestStatus {
  PENDING = 'pending',
  DELIVERED = 'delivered',
  DECLINED = 'declined',
}

export interface Request extends BaseModel {}
