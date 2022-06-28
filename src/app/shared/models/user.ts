import { BaseModel } from './base-model';

export enum UserType {
  customer = 'customer',
}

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
export const UserTypeAll = Object.values(UserType);

export enum UserStatus {
  active = 'active',
  paused = 'paused',
  disabled = 'disabled',
}

interface BaseUser extends BaseModel {
  email: string;
  firstName?: string;
  lastName?: string;
  lastActivity?: Date;
  profilePictureUrl?: string;
  profilePictureKey?: string;
  // only for editing
  password?: string;
}

export interface User extends BaseUser {
  status: UserStatus;
  type: UserType;
  occupation?: string;
}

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
