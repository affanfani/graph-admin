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

export interface GraphVideo {
  url: string;
  name: string;
}

export interface Notable extends BaseUser {
  status: NotableStatus;
  profession: string;
  phone: string;
  graphPrice: number; // in cents
  brokerTake: number; // percentage
  emails: string[];
  bio: string;
  graphVideoKey: string;
  graphVideos: GraphVideo[];
  graphVideoName?: string; // only for adding
}

export enum NotableProfessions {
  actor = 'actor',
  artist = 'artist',
  singer = 'singer',
  producer = 'producer',
}
