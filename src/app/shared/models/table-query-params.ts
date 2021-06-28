export interface TableQueryParams {
  start?: number;
  length?: number;
  sortColumn?: string;
  sortOrder?: '' | 'asc' | 'desc';
  search?: string;
  [key: string]: any;
}
