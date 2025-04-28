import { AssetResponseDto } from '../services/assets.service';
import { BrushDefinition } from '../utils/constants';
import { NotableAsset } from './notable';

export enum AssetStatus {
  SHOWING = 'showing',
  DISABLED = 'disabled',
}

export enum AssetType {
  audio = 'audio',
  backgroundVideo = 'backgroundVideo',
  brush = 'brush',
  brushDefinition = 'brushDefinition',
  soundtrackCategory = 'soundtrackCategory', // enforced
  backgroundIntroVideo = 'backgroundIntroVideo',
  backgroundOutroVideo = 'backgroundOutroVideo',
}

export enum BrushType {
  // WHITE = 'White',
  RUBIN = 'Rubin',
  GOLD = 'Gold',
  SILVER = 'Silver',
  ROYAL_BLUE = 'Royal blue',
  EMERALD = 'Emerald',
  WHITE_SILVER = 'White Silver',
  BLACK_SILVER = 'Black Silver'
}

export enum AssetTab {
  GENERAL = 'general',
  NOTABLES = 'notables',
}

export enum BackgroundTextPosition {
  LEFT = 'Left',
  RIGHT = 'Right',
}

export enum BackgroundType {
  DYNAMIC_LEGACY = 'Dynamic legacy',
  STATIC = 'Static',
}

export class CreateAssetsDto {
  assets: NotableAsset[];
  notableId?: string;
  soundtrackCategoryId?: string;
}

export class UpdateAssetsDto {
  asset: NotableAsset;
  notableId?: string;
}

export interface ReassignAssets {
  assets: NotableAsset[];
  notableId?: string;
  soundtrackCategoryId?: string;
}

export interface Asset {
  _id?: string;
  updatedAt?: Date;
  createdAt?: Date;
  name: string;
  key?: string;
  url?: string;
  status: AssetStatus;
  soundtrackCategoryId?: string;
  notableId: string;
  type: AssetType;
  backgroundType?: BackgroundType;
  backgroundTextPosition?: BackgroundTextPosition;
  thumbnailKey?: string;
  thumbnailUrl?: string;

  backgroundIntroKey?: string;
  backgroundIntroUrl?: string;
  backgroundIntroThumbnailKey?: string;
  backgroundIntroThumbnailUrl?: string;
  backgroundIntroDurationSeconds?: number;
  backgroundLoopKey?: string;
  backgroundLoopUrl?: string;
  backgroundLoopThumbnailKey?: string;
  backgroundLoopThumbnailUrl?: string;
  backgroundOutroKey?: string;
  backgroundOutroUrl?: string;
  backgroundOutroThumbnailKey?: string;
  backgroundOutroThumbnailUrl?: string;
  backgroundStaticImageKey?: string;
  backgroundStaticImageUrl?: string;
  backgroundStaticImageThumbnailKey?: string;
  backgroundStaticImageThumbnailUrl?: string;
  width?: number;
  height?: number;
}

export class GraphAssets {
  backgroundId?: string;
  background?: AssetResponseDto;

  soundtrackId?: string;
  soundtrack?: AssetResponseDto;

  brushType?: BrushType;
  brush?: BrushDefinition;
}

export interface BackgroundAsset extends Asset {
  backgroundType?: BackgroundType;
  backgroundTextPosition: BackgroundTextPosition;
  backgroundLoopUrl?: string;
  backgroundStaticImageUrl?: string;
  width?: number;
  height?: number;
}

export interface AudioAsset extends Asset {
  soundtrackCategoryId: string;
  soundtrackCategoryName: string;
}
