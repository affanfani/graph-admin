import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CrudService } from './crud.service';
import { Applicant } from '../models/applicant';

@Injectable({
  providedIn: 'root',
})
export class ApplicantService extends CrudService<Applicant> {
  constructor(http: HttpClient) {
    super(http, 'applicants');
  }
}
