import { User } from '../models/user';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ExportService {
  generateCsv(data: User[], columnDelimiter: string = ',', lineDelimiter: string = '\n', file: string = 'users.csv') {
    const keys = ['Join date', 'First Name', 'Last Name', 'Email', 'Status', 'Type'];

    let result = keys.join(columnDelimiter) + lineDelimiter;
    result += data
      .map((item) => [item.createdAt, item.firstName, item.lastName, item.email, item.status, item.type])
      .map((item) => item.join(columnDelimiter))
      .join(lineDelimiter);

    const csv = 'data:text/csv;charset=utf-8,' + result;
    const uri = encodeURI(csv);

    const link = document.createElement('a');
    link.setAttribute('href', uri);
    link.setAttribute('download', file);
    link.click();
  }
}
