import { BaseUser } from './user';

export enum NotableStatus {
  active = 'active',
  blocked = 'blocked',
  pending = 'pending',
}

export interface Notable extends BaseUser {
  status: NotableStatus;
  occupation?: string;
}
