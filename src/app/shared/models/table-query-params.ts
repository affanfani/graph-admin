import { AdminType } from './admin';
import { AssetTab, AssetType } from './asset';

export interface TableQueryParams {
  start?: number;
  length?: number;
  sortColumn?: string;
  sortOrder?: '' | 'asc' | 'desc';
  search?: string;
  adminType?: AdminType;
  assetType?: AssetType;
  assetTab?: AssetTab;
  [key: string]: any;
}
