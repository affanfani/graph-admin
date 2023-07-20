import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { TableUtils } from '../../utils/table.utils';
import { EnrollType } from '../../models/applicant';

@Component({
  selector: 'app-filter-by-applicant-type',
  templateUrl: './filter-by-applicant-type.component.html',
  styleUrls: ['./filter-by-applicant-type.component.scss'],
})
export class FilterByApplicantTypeComponent implements OnChanges {
  @Input() queryParams: ParamMap;
  @Input() fragment: string | null;
  @Input() columnName: string;
  @Input() columnDisplayName: string;
  @Input('setQueryParams') setQueryParams: (queryParams: any) => Promise<void>;

  EnrollType = EnrollType;

  type = '';

  constructor(private router: Router, private route: ActivatedRoute) {
    // router and route are needed in setQueryParams method on DataTableComponent
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.type = this.queryParams.get('type');
  }

  async filterBy(type: EnrollType | '') {
    if (this.type === type) {
      type = null;
    }
    const tableQueryParams = TableUtils.parseParams(this.queryParams);
    await this.setQueryParams({
      ...tableQueryParams,
      column: this.columnName,
      sortOrder: null,
      type,
      role: null,
    });
  }
}
