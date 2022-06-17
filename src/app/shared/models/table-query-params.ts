import { AdminType } from './user';

export interface TableQueryParams {
  start?: number;
  length?: number;
  sortColumn?: string;
  sortOrder?: '' | 'asc' | 'desc';
  search?: string;
  adminTypeFilter?: AdminType;
  [key: string]: any;
}
