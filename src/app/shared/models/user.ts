import { BaseModel } from './base-model';
import { UploadScope } from './upload';

export enum UserType {
  admin = 'admin',
  customer = 'customer',
}

export enum UserStatus {
  active = 'active',
  suspended = 'suspended',
  // pending = 'pending'
}

interface BaseUser extends BaseModel {
  email: string;
  status: UserStatus;
  type: UserType;
}

export interface User extends BaseUser {
  firstName?: string;
  lastName?: string;
  profilePicture?: string;
  profilePictureUrl?: string;
}

export interface Admin extends BaseUser {
  type: UserType;
}
