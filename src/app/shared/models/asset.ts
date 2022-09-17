import { NotableAsset } from './notable';

export enum AssetStatus {
  SHOWING = 'showing',
  DISABLED = 'disabled',
}

export enum AssetTabs {
  GENERAL = 'General',
  NOTABLES = 'Notables',
}

export class CreateAsset {
  assetsKeys: NotableAsset[];
  notableId: string;
  soundtrackCategory?: string;
}

export interface Asset {
  _id?: string;
  updatedAt?: Date;
  createdAt?: Date;
  name: string;
  key?: string;
  url?: string;
  status: AssetStatus;
  soundtrackCategory?: string;
  notableId: string;
}
