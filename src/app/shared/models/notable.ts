import { SafeResourceUrl } from '@angular/platform-browser';
import { AssetResponseDto } from '../services/assets.service';
import { AssetStatus, AssetType, BackgroundTextPosition, BackgroundType, GraphAssets } from './asset';
import { Request } from './request';
import { BaseUser } from './user';

export enum NotableStatus {
  approve = 'approve',
  active = 'active',
  inactive = 'inactive',
  disabled = 'disabled',
  away = 'away',
  pending = 'pending',
  blocked = 'blocked',
  reported = 'reported',
}

export interface NotableAsset {
  _id?: string;
  name?: string;

  type?: AssetType;
  backgroundType?: BackgroundType;

  key?: string | ArrayBuffer | SafeResourceUrl;
  thumbnailKey?: string | ArrayBuffer | SafeResourceUrl;

  backgroundTextPosition?: BackgroundTextPosition;

  backgroundIntroDurationSeconds?: number;
  backgroundIntroKey?: string | ArrayBuffer | SafeResourceUrl;
  backgroundIntroThumbnailKey?: string | ArrayBuffer | SafeResourceUrl;
  backgroundIntroName?: string;
  backgroundLoopKey?: string | ArrayBuffer | SafeResourceUrl;
  backgroundLoopThumbnailKey?: string | ArrayBuffer | SafeResourceUrl;
  backgroundLoopName?: string;
  backgroundOutroKey?: string | ArrayBuffer | SafeResourceUrl;
  backgroundOutroThumbnailKey?: string | ArrayBuffer | SafeResourceUrl;
  backgroundOutroName?: string;
  backgroundStaticImageKey?: string | ArrayBuffer | SafeResourceUrl;
  backgroundStaticImageThumbnailKey?: string | ArrayBuffer | SafeResourceUrl;
  backgroundStaticImageName?: string;

  width?: number;
  height?: number;
}

export interface NotableAssetDisplayed extends AssetResponseDto {
  status?: AssetStatus;
  createdAt?: Date;
}

export interface NotableAssetForUpdate {
  name: string;
}

export enum NotableAvailableForSigningStatus {
  AVAILABLE = 'available',
  UNAVAILABLE = 'unavailable',
}

export interface DeviceVerification {
  deviceSerialNumber?: string;
  verificationCode: string;
  expiresAt: Date;
  activatedAt?: Date;
}

export interface Notable extends BaseUser {
  status: NotableStatus;
  profession: string;
  preferredUrlHandle:string;
  phone: string;
  handle: string;
  applicantProfilePictureUrl:string;
  notableSceneAssets:NotableSceneAsset[];
  applicantAssets:ApplicantSceneAsset[];
  graphPrice: number; // in cents
  graphWithVoiceOverPrice?: number; // in cents
  noteTakePercent: number;
  brokerTakePercent: number;
  brokerId?: string;
  graphId?:string;
  email: string;
  emails?: string[]; // deprecated - it was in initial implementation
  bio: string;
  introVideoBackgroundName?:string,
  introVideoKey?: string;
  introVideoUrl?: string;
  signatureKey?:string;
  introVideoThumbnailUrl?:string;
  soundtracksKeys?: NotableAsset[]; // only for adding
  soundtracks?: NotableAssetDisplayed[];
  backgroundVideosKeys?: NotableAsset[]; // only for adding
  backgrounds?: NotableAssetDisplayed[];
  brushes?: NotableAssetDisplayed[];
  asset?: NotableAsset; // only for adding and update
  deviceVerification?: DeviceVerification;
  maxGraphRequestsCount?: number | null;
  availableForSigning: NotableAvailableForSigningStatus;
  introVideoThumbnailKey:string;
  graphs?: Request[];
  introVideoAssets?: GraphAssets;
  stats: { activeRequests: number; fulfilledRequests: number; declinedRequests: number, expiredRequests: number};
  verificationPictureUrls?: string[];
  isHidden?: boolean;
  protectedUsername?: string;
  protectedPassword?: string;
  isPasswordProtected?: boolean;
  deleteNotableSceneAssetId:string;
  stripeAccountId?: string;
  isTrending?: boolean;
  isOnboarded?: boolean;
  conferenceMode?: boolean;
  featureFlags?: Array<{
    featureFlag: string;
    version: number;
  }>;
  groups?: string[]; // Franchise groups this notable belongs to
}

export enum NotableProfession {
  actor = 'actor',
  artist = 'artist',
  singer = 'singer',
  producer = 'producer',
}

export interface ApplicantSceneAsset {
  _id: string;
  applicantSceneAssetKey: string;
  applicantSceneAssetUrl: string;
  mimetype:string;
}

export interface NotableSceneAsset {
  notableSceneAssetKey: string;

  notableSceneAssetUrl?: string;

  mimetype:string;

}

