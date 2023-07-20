import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { TableUtils } from '../../utils/table.utils';
import { BrokerRole } from '../../models/applicant';

@Component({
  selector: 'app-filter-by-applicant-role',
  templateUrl: './filter-by-applicant-role.component.html',
  styleUrls: ['./filter-by-applicant-role.component.scss'],
})
export class FilterByApplicantRoleComponent implements OnChanges {
  @Input() queryParams: ParamMap;
  @Input() fragment: string | null;
  @Input() columnName: string;
  @Input() columnDisplayName: string;
  @Input('setQueryParams') setQueryParams: (queryParams: any) => Promise<void>;

  BrokerRole = BrokerRole;
  role = '';

  constructor(private router: Router, private route: ActivatedRoute) {
    // router and route are needed in setQueryParams method on DataTableComponent
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.role = this.queryParams.get('role');
  }

  async sortBy(role: BrokerRole | '') {
    if (this.role === role) {
      role = null;
    }
    const tableQueryParams = TableUtils.parseParams(this.queryParams);
    await this.setQueryParams({
      ...tableQueryParams,
      column: this.columnName,
      sortOrder: null,
      role,
    });
  }
}
