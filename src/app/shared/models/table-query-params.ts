import { AdminType } from './admin';

export interface TableQueryParams {
  start?: number;
  length?: number;
  sortColumn?: string;
  sortOrder?: '' | 'asc' | 'desc';
  search?: string;
  adminType?: AdminType;
  [key: string]: any;
}
