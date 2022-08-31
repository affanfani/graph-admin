import { SafeResourceUrl } from '@angular/platform-browser';
import { UploadAssetType } from '../components/upload-assets-dialog/upload-assets-dialog.component';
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

export enum AssetStatus {
  SHOWING = 'showing',
  DISABLED = 'disabled',
}

export interface NotableAsset {
  key: string | ArrayBuffer | SafeResourceUrl;
  name: string;
  type: UploadAssetType;
  status: AssetStatus;
  createdAt?: Date;
}

export interface NotableAssetForUpdate extends NotableAsset {
  action: 'update' | 'delete';
  type: UploadAssetType;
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
  backgroundVideosKeys?: NotableAsset[]; // only for adding
  backgroundVideos?: NotableAsset[];
  asset?: NotableAsset; // only for adding and update
  assetsKeys?: NotableAsset[]; // only for adding
}

export enum NotableProfession {
  actor = 'actor',
  artist = 'artist',
  singer = 'singer',
  producer = 'producer',
}
