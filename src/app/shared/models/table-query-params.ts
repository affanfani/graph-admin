import { AssetType } from '../components/upload-assets-dialog/upload-assets-dialog.component';
import { AdminType } from './admin';

export interface TableQueryParams {
  start?: number;
  length?: number;
  sortColumn?: string;
  sortOrder?: '' | 'asc' | 'desc';
  search?: string;
  adminType?: AdminType;
  assetType?: AssetType;
  [key: string]: any;
}
