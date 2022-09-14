import { AssetType } from '../components/upload-assets-dialog/upload-assets-dialog.component';
import { NotableAsset } from './notable';

export enum AssetStatus {
  SHOWING = 'showing',
  DISABLED = 'disabled',
}

export enum SoundtrackCategory {
  ENERGETIC = 'energetic',
}

export enum AssetTabs {
  GENERAL = 'General',
  NOTABLES = 'Notables',
}

export class CreateAsset {
  assetsKeys: NotableAsset[];
  notableId: string;
  soundtrackCategory?: SoundtrackCategory;
}

export interface Asset {
  _id?: string;
  updatedAt?: Date;
  createdAt?: Date;
  name: string;
  key?: string;
  url?: string;
  status: AssetStatus;
  soundtrackCategory?: SoundtrackCategory;
  notableId: string;
  type: AssetType;
}
