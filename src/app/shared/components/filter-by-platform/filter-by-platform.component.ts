import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { TableUtils } from '../../utils/table.utils';
import { FollowersPlatform } from '../../models/applicant';

@Component({
  selector: 'app-filter-by-platform',
  templateUrl: './filter-by-platform.component.html',
  styleUrls: ['./filter-by-platform.component.scss'],
})
export class FilterByPlatformComponent implements OnChanges {
  @Input() queryParams: ParamMap;
  @Input() fragment: string | null;
  @Input() columnName: string;
  @Input() columnDisplayName: string;
  @Input('setQueryParams') setQueryParams: (queryParams: any) => Promise<void>;

  FollowersPlatform = FollowersPlatform;
  activePlatform = '';

  constructor(private router: Router, private route: ActivatedRoute) {
    // router and route are needed in setQueryParams method on DataTableComponent
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.activePlatform = this.queryParams.get('followersPlatform');
  }

  async sortBy(followersPlatform: FollowersPlatform | '') {
    if (this.activePlatform === followersPlatform) {
      followersPlatform = null;
    }
    const tableQueryParams = TableUtils.parseParams(this.queryParams);
    await this.setQueryParams({
      ...tableQueryParams,
      column: this.columnName,
      sortOrder: null,
      followersPlatform,
    });
  }
}
