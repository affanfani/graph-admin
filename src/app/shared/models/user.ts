import { BaseModel } from './base-model';
import { Report } from './report';

export enum UserType {
  customer = 'customer',
}

export const UserTypeAll = Object.values(UserType);

export enum UserStatus {
  active = 'active',
  paused = 'paused',
  disabled = 'disabled',
  blocked = 'blocked',
  reported = 'reported',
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
