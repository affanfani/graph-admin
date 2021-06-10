export interface TableQueryParams {
    page?: number;
    length?: number;
    sortColumn?: string;
    sortOrder?: '' | 'asc' | 'desc';
    search?: string;
    [key: string]: any;
}
