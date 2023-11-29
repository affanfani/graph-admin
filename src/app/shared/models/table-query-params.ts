import { AdminType } from './admin';
import { AssetTab, AssetType } from './asset';

export interface TableQueryParams {
  start?: number;
  length?: number;
  column?: string;
  sortOrder?: '' | 'asc' | 'desc' | -1 | 1;
  search?: string;
  adminType?: AdminType;
  assetType?: AssetType;
  assetTab?: AssetTab;
  [key: string]: any;
}
