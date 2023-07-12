import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { AssetStatus } from '../../models/asset';
import { NotableStatus } from '../../models/notable';
import { RequestStatus } from '../../models/request';
import { TableUtils } from '../../utils/table.utils';
import { UserStatus } from '../../models/user';
import { ApplicantStatus } from '../../models/applicant';

export enum StatusEntity {
  NOTABLE = 'notable',
  ASSET = 'asset',
  REQUEST = 'request',
  USER = 'user',
  APPLICANT = 'applicant',
}

@Component({
  selector: 'app-sort-by-status',
  templateUrl: './sort-by-status.component.html',
  styleUrls: ['./sort-by-status.component.scss'],
})
export class SortByStatusComponent implements OnChanges {
  @Input() queryParams: ParamMap;
  @Input() fragment: string | null;
  @Input() columnName: string;
  @Input() columnDisplayName: string;
  @Input('setQueryParams') setQueryParams: (queryParams: any) => Promise<void>;
  @Input() statusEntityInput: StatusEntity;

  requestStatus = RequestStatus;
  assetStatus = AssetStatus;
  userStatus = UserStatus;

  applicantStatus = ApplicantStatus;
  statusEntity = StatusEntity;

  activeSortOrder = '';
  activeSortColumn = '';
  activeStatus = '';

  constructor(private router: Router, private route: ActivatedRoute) {}

  ngOnChanges(changes: SimpleChanges): void {
    this.activeSortOrder = changes.queryParams?.currentValue.get('sortOrder');
    this.activeSortColumn = changes.queryParams?.currentValue.get('column');
    this.activeStatus = this.queryParams.get('status');
  }

  async sortOrderByStatus(sortOrder: 'asc' | 'desc' | '') {
    if (this.activeSortOrder === sortOrder) {
      sortOrder = '';
    }
    const tableQueryParams = TableUtils.parseParams(this.queryParams);
    await this.setQueryParams({ ...tableQueryParams, column: this.columnName, status: null, sortOrder, start: 0 });
  }

  async sortByStatusOnly(status: AssetStatus | NotableStatus | RequestStatus | UserStatus | ApplicantStatus | null) {
    if (this.activeStatus === status) {
      status = null;
    }
    const tableQueryParams = TableUtils.parseParams(this.queryParams);
    await this.setQueryParams({
      ...tableQueryParams,
      column: status === null ? null : this.columnName,
      sortOrder: null,
      status,
      start: 0,
    });
  }
}
