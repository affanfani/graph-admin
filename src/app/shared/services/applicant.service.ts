import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CrudService } from './crud.service';
import { Applicant, BulkUpdateApplicantsDto } from '../models/applicant';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ApplicantService extends CrudService<Applicant> {
  constructor(http: HttpClient) {
    super(http, 'applicants');
  }

  async bulkUpdateApplicants(applicants: BulkUpdateApplicantsDto) {
    const result = await firstValueFrom(
      this.http.put(`${this.endpoint}/bulk`, applicants)
    );
    this.dataChangedSubject.next(true);
    return result;
  }
}
