import { BaseModel } from './base-model';
import { UploadScope } from './upload';

export enum UserType {
  customer = 'customer',
}

export enum AdminType {
  SUPERADMIN = 'Superadmin',
  CONCIERGE = 'Concierge',
  BROKER = 'Broker',
}

export enum AdminStatus {
  ACTIVE = 'Active',
  SUSPENDED = 'Suspended',
  INVITED = 'Invited',
}
export const AdminTypeAll = Object.values(AdminType);

export enum UserStatus {
  active = 'active',
  suspended = 'suspended',
  // pending = 'pending'
}

interface BaseUser extends BaseModel {
  email: string;
  status: UserStatus;
}

export interface User extends BaseUser {
  firstName?: string;
  lastName?: string;
  profilePicture?: string;
  profilePictureUrl?: string;
  lastActivity?: Date;
  type: UserType;
}

export interface Admin extends BaseUser {
  type: AdminType;
  // only for editing
  password?: string;
  profilePictureUrl?: string;
}
