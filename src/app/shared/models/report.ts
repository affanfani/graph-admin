import { BaseModel } from './base-model';
import { Notable } from './notable';
import { User, UserStatus } from './user';

export enum ReportReason {
  spam = "It's spam",
  other = 'Other',
}

export interface Report extends BaseModel {
  user: User;
  notable: Notable;
  status: UserStatus;
  reason: ReportReason;
  comment: string;
}
