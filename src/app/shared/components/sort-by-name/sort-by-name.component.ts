import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { TableUtils } from '../../utils/table.utils';

@Component({
  selector: 'app-sort-by-name',
  templateUrl: './sort-by-name.component.html',
  styleUrls: ['./sort-by-name.component.scss'],
})
export class SortByNameComponent implements OnInit {
  @Input() activeSortDirection: string;
  @Input() queryParams: ParamMap;
  @Input() fragment: string | null;
  @Input('setQueryParams') setQueryParams: (queryParams: any) => Promise<void>;

  constructor(private router: Router, private route: ActivatedRoute) {}

  ngOnInit(): void {}

  async sortAscendingByName() {
    const tableQueryParams = TableUtils.parseParams(this.queryParams);
    await this.setQueryParams({ ...tableQueryParams, column: 'name', sortOrder: 'asc' });
  }

  async sortDescendingByName() {
    const tableQueryParams = TableUtils.parseParams(this.queryParams);
    await this.setQueryParams({ ...tableQueryParams, column: 'name', sortOrder: 'desc' });
  }
}
