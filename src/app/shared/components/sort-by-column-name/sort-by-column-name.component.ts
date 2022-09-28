import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { TableUtils } from '../../utils/table.utils';

@Component({
  selector: 'app-sort-by-column-name',
  templateUrl: './sort-by-column-name.component.html',
  styleUrls: ['./sort-by-column-name.component.scss'],
})
export class SortByColumnNameComponent implements OnInit, OnChanges {
  @Input() queryParams: ParamMap;
  @Input() fragment: string | null;
  @Input() columnName: string;
  @Input() columnDisplayName: string;
  @Input('setQueryParams') setQueryParams: (queryParams: any) => Promise<void>;

  activeSortOrder = '';
  activeSortColumn = '';

  constructor(private router: Router, private route: ActivatedRoute) {
    // router and route are needed in setQueryParams method on DataTableComponent
  }

  ngOnInit(): void {
    this.activeSortOrder = this.queryParams.get('sortOrder');
    this.activeSortColumn = this.queryParams.get('column');
  }

  ngOnChanges(changes: SimpleChanges): void {
    this.activeSortOrder = changes.queryParams.currentValue.get('sortOrder');
    this.activeSortColumn = changes.queryParams.currentValue.get('column');
  }

  async sortByName(sortOrder: 'asc' | 'desc' | '') {
    if (this.activeSortOrder === sortOrder) {
      sortOrder = '';
    }
    const tableQueryParams = TableUtils.parseParams(this.queryParams);
    await this.setQueryParams({ ...tableQueryParams, column: this.columnName, sortOrder });
  }
}
