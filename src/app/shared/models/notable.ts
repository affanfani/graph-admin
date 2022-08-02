import { BaseUser } from './user';

export enum NotableStatus {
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

export interface Notable extends BaseUser {
  status: NotableStatus;
  profession: string;
  phone: string;
  graphPrice: number; // in cents
  brokerTake: number; // percentage
  graphAssetUrl: string;
  emails: string[];
  bio: string;
}

export enum notableProfessions {
  actor = 'actor',
  artist = 'artist',
  singer = 'singer',
  producer = 'producer',
}
