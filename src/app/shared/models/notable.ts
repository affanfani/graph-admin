import { SafeResourceUrl } from '@angular/platform-browser';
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

export interface NotableAsset {
  key: string | ArrayBuffer | SafeResourceUrl;
  name: string;
}

export interface NotableAssetForUpdate extends NotableAsset {
  action: 'update' | 'delete';
}

export interface Notable extends BaseUser {
  status: NotableStatus;
  profession: string;
  phone: string;
  graphPrice: number; // in cents
  brokerTake: number; // percentage
  email: string;
  bio: string;
  graphVideoKey: string;
  graphVideos: NotableAsset[];
  graphVideoName?: string; // only for adding
  soundtracksKeys?: NotableAsset[]; // only for adding
  soundtracks?: NotableAsset[];
  soundtrack?: NotableAsset; // only for update
  backgroundVideosKeys?: NotableAsset[]; // only for adding
  backgroundVideos?: NotableAsset[];
}

export enum NotableProfession {
  actor = 'actor',
  artist = 'artist',
  singer = 'singer',
  producer = 'producer',
}
