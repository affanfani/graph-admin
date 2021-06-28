import { User } from '../models/user';
import { Injectable } from '@angular/core';
import { StringUtils } from '../utils/string.utils';

export interface ExportOptions {
  columns?: string[];
  columnDelimiter?: string;
  lineDelimiter?: string;
  filename?: string;
}

@Injectable({
  providedIn: 'root',
})
export class ExportService {
  generateCsv(data: User[], options: ExportOptions) {
    const columnDelimiter = options.columnDelimiter || ',';
    const lineDelimiter = options.lineDelimiter || '\n';
    const filename = options.filename || 'file.csv';
    const columns = options.columns || Object.keys(data[0]);

    const header = columns.map((column) => StringUtils.textHumanize(column));
    // const keys = ['Join date', 'First Name', 'Last Name', 'Email', 'Status', 'Type'];

    let result = header.join(columnDelimiter) + lineDelimiter;
    result += data
      // .map((item) => [item.createdAt, item.firstName, item.lastName, item.email, item.status, item.type])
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
