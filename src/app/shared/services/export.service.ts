import { Injectable } from '@angular/core';
import { TableQueryParams } from '../models/table-query-params';
import { CrudService } from './crud.service';

@Injectable({
  providedIn: 'root',
})
export class ExportService {
  constructor() {}

  async exportCsv<T, Service extends CrudService<T>>(
    service: Service,
    params: TableQueryParams,
    filename: string,
    options: {
      headers: string[];
      columns: string[];
      columnDelimiter?: string;
      lineDelimiter?: string;
      ids?: string[];
    }
  ) {
    let allData: T[] = await this.getCsvData(service, params);
    if (options.ids?.length) {
      allData = allData.filter((item: any) => options.ids.includes(item._id));
    }

    this.generateCsv(allData, filename, {
      headers: options.headers,
      columns: options.columns,
      columnDelimiter: options.columnDelimiter,
      lineDelimiter: options.lineDelimiter,
    });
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
    options: { headers: string[]; columns: string[]; columnDelimiter?: string; lineDelimiter?: string }
  ) {
    const columnDelimiter = options.columnDelimiter || ',';
    const lineDelimiter = options.lineDelimiter || '\n';
    const columns = options.columns;
    const headers = options.headers;
    const getDeepProperty = (item: any, prop: string) => {
      return prop.split('.').reduce((a, b) => {
        if (!a[b]) return '';
        return a[b];
      }, item);
    };

    let result = headers.join(columnDelimiter) + lineDelimiter;
    try {
      result += data
        .map((item) => columns.map((column) => this.escapeCsvItem(getDeepProperty(item, column))))
        .map((item) => item.join(columnDelimiter))
        .join(lineDelimiter);
    } catch (error) {
      // for debugging
      console.error('error', error);
    }

    const csv = 'data:text/csv;charset=utf-8,' + result;
    const blob = new Blob([result], { type: csv });
    const link = document.createElement('a');
    link.setAttribute('href', window.URL.createObjectURL(blob));
    link.setAttribute('download', filename);
    link.click();
  }

  escapeCsvItem(value?: string): string {
    if ('undefined' === value) {
      return '';
    }
    value = value.toString();
    if (value.includes(',')) {
      value = value.replace('"', '""');
      return `"${value}"`;
    }
    return value;
  }
}
