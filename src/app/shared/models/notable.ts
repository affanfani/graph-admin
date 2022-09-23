import { SafeResourceUrl } from '@angular/platform-browser';
import { AssetType } from '../components/upload-assets-dialog/upload-assets-dialog.component';
import { AssetStatus } from './asset';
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
  type: AssetType;
}

export interface NotableAssetDisplayed extends NotableAsset {
  _id: string;
  status: AssetStatus;
  createdAt: Date;
}

export interface NotableAssetForUpdate {
  name: string;
}

export interface Notable extends BaseUser {
  status: NotableStatus;
  profession: string;
  phone: string;
  graphPrice: number; // in cents
  brokerTake: number; // percentage
  email: string;
  emails?: string[]; // deprecated - it was in initial implementation
  bio: string;
  graphVideoKey: string;
  graphVideos: NotableAssetDisplayed[];
  graphVideoName?: string; // only for adding
  soundtracksKeys?: NotableAsset[]; // only for adding
  soundtracks?: NotableAssetDisplayed[];
  backgroundVideosKeys?: NotableAsset[]; // only for adding
  backgroundVideos?: NotableAssetDisplayed[];
  brushes?: NotableAssetDisplayed[];
  asset?: NotableAsset; // only for adding and update
  assetsKeys?: NotableAsset[]; // only for adding
}

export enum NotableProfession {
  actor = 'actor',
  artist = 'artist',
  singer = 'singer',
  producer = 'producer',
}
