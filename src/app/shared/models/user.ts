import { BaseModel } from './base-model';

export enum UserType {
  customer = 'customer',
}

export const UserTypeAll = Object.values(UserType);

export enum UserStatus {
  active = 'active',
  paused = 'paused',
  disabled = 'disabled',
}

export interface BaseUser extends BaseModel {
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
