import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Report } from '../models/report';
import { CrudService } from './crud.service';

@Injectable({
  providedIn: 'root',
})
export class ReportService extends CrudService<Report> {
  constructor(http: HttpClient) {
    super(http, 'reports');
  }
}
