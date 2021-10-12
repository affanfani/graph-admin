import { Admin, User } from '../models/user';
import { Injectable } from '@angular/core';
import { StringUtils } from '../utils/string.utils';
import { TableQueryParams } from '../models/table-query-params';
import { CrudService } from './crud.service';
import { UserService } from './user.service';

export interface ExportOptions {
  headers?: string[];
  columns?: string[];
  columnDelimiter?: string;
  lineDelimiter?: string;
  filename?: string;
}

@Injectable({
  providedIn: 'root',
})
export class ExportService {
  async exportCsv<T, Service extends CrudService<T>>(
    service: Service,
    params: TableQueryParams,
    options: ExportOptions
  ) {
    let allData = await this.getCsvData(service, params);

    const columnDelimiter = options.columnDelimiter || ',';
    const lineDelimiter = options.lineDelimiter || '\n';
    const filename = options.filename || 'file.csv';
    const columns = options.columns || Object.keys(allData[0]);

    const header = columns.map((column) => StringUtils.textHumanize(column));

    let result = header.join(columnDelimiter) + lineDelimiter;
    result += allData
      .map((item) => columns.map((column) => item[column]))
      .map((item) => item.join(columnDelimiter))
      .join(lineDelimiter);

    const csv = 'data:text/csv;charset=utf-8,' + result;
    const uri = encodeURI(csv);

    const link = document.createElement('a');
    link.setAttribute('href', uri);
    link.setAttribute('download', filename);
    link.click();
  }

  async getCsvData<T, Service extends CrudService<T>>(service: Service, params: TableQueryParams): Promise<T[]> {
    let allData = [];
    let total = 0;

    do {
      let items = await service.getAll(params);
      total = items.total;
      allData = allData.concat(items?.data ?? []);
      params.start++;
      if (items?.data?.length === 0) break;
    } while (allData.length < total);

    return allData;
  }

  generateCsv<T>(
    data: T[],
    filename: string,
    options: { columns: string[]; headers: string[]; columnDelimiter?: string; lineDelimiter?: string }
  ) {
    const columnDelimiter = options.columnDelimiter || ',';
    const lineDelimiter = options.lineDelimiter || '\n';
    const columns = options.columns;
    const headers = options.headers;

    let result = headers.join(columnDelimiter) + lineDelimiter;
    result += data
      .map((item) => columns.map((column) => item[column]))
      .map((item) => item.join(columnDelimiter))
      .join(lineDelimiter);

    const csv = 'data:text/csv;charset=utf-8,' + result;
    const uri = encodeURI(csv);

    const link = document.createElement('a');
    link.setAttribute('href', uri);
    link.setAttribute('download', filename);
    link.click();
  }
}
