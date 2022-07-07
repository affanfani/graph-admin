import { BaseUser, User } from './user';

export enum AdminType {
  SUPERADMIN = 'superadmin',
  CONCIERGE = 'concierge',
  BROKER = 'broker',
}

export enum AdminStatus {
  ACTIVE = 'active',
  DISABLED = 'disabled',
  PAUSED = 'paused',
  INVITED = 'invited',
}

export const AdminTypeAll = Object.values(AdminType);

export interface Admin extends BaseUser {
  status: AdminStatus;
  type: AdminType;
}

export interface Concierge extends Admin {
  clients?: number;
  brokers?: number;
  conciergeClients?: User[];
  averageTake?: number;
}

export interface Broker extends Admin {
  clients?: number;
  brokerClients?: User[];
  averageTake?: number;
}
