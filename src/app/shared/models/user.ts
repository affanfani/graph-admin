import { BaseModel } from './base-model';
import { Report } from './report';

export enum UserType {
  customer = 'customer',
}

export const UserTypeAll = Object.values(UserType);

export enum UserStatus {
  approve = 'approve',
  active = 'active',
  inactive = 'inactive',
  paused = 'paused',
  disabled = 'disabled',
  away = 'away',
  pending = 'pending',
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
}
