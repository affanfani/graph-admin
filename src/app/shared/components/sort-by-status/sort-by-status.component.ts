import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { AssetStatus, BackgroundType } from '../../models/asset';
import { NotableStatus } from '../../models/notable';
import { RequestPaymentStatus, RequestStatus } from '../../models/request';
import { TableUtils } from '../../utils/table.utils';
import { ApplicantStatus } from '../../models/applicant';
import { UserStatus } from '../../models/user';

export enum StatusEntity {
  NOTABLE = 'notable',
  ASSET = 'asset',
  REQUEST = 'request',
  REQUEST_PAYMENT = 'request payment',
  APPLICANT = 'applicant',
  USER = 'user',
  BACKGROUND_TYPE = 'background type',
}

@Component({
  selector: 'app-sort-by-status',
  templateUrl: './sort-by-status.component.html',
  styleUrls: ['./sort-by-status.component.scss'],
})
export class SortByStatusComponent implements OnChanges {
  @Input() queryParams: ParamMap;
  @Input() fragment: string | null;
  @Input() columnName: string = 'status';
  @Input() columnDisplayName: string;
  @Input('setQueryParams') setQueryParams: (queryParams: any) => Promise<void>;
  @Input() statusEntityInput: StatusEntity;

  RequestStatus = RequestStatus;
  RequestPaymentStatus = RequestPaymentStatus;
  AssetStatus = AssetStatus;
  ApplicantStatus = ApplicantStatus;
  UserStatus = UserStatus;
  BackgroundType = BackgroundType;

  statusEntity = StatusEntity;

  activeSortOrder = '';
  activeSortColumn = '';
  activeStatus = '';

  constructor(private router: Router, private route: ActivatedRoute) {}

  ngOnChanges(changes: SimpleChanges): void {
    this.activeSortOrder = changes.queryParams?.currentValue.get('sortOrder');
    this.activeSortColumn = changes.queryParams?.currentValue.get('column');
    this.activeStatus = this.queryParams.get(this.columnName);
  }

  async sortOrderByStatus(sortOrder: 'asc' | 'desc' | '') {
    if (this.activeSortOrder === sortOrder) {
      sortOrder = '';
    }
    const tableQueryParams = TableUtils.parseParams(this.queryParams);
    await this.setQueryParams({
      ...tableQueryParams,
      column: this.columnName,
      sortOrder,
      start: 0,
      ...(this.columnName === 'status' && {
        status: null,
      }),
      ...(this.columnName === 'paymentStatus' && {
        paymentStatus: null,
      }),
    });
  }

  async sortByStatusOnly(
    status:
      | AssetStatus
      | NotableStatus
      | RequestStatus
      | ApplicantStatus
      | UserStatus
      | RequestPaymentStatus
      | BackgroundType
      | ''
  ) {
    if (this.activeStatus === status) {
      status = null;
    }
    const tableQueryParams = TableUtils.parseParams(this.queryParams);
    await this.setQueryParams({
      ...tableQueryParams,
      column: status === null ? null : this.columnName,
      sortOrder: null,
      start: 0,
      [this.columnName]: status,
    });
  }
}
