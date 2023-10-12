import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { TableUtils } from '../../utils/table.utils';

@Component({
  selector: 'app-sort-by-boolean-field',
  templateUrl: './sort-by-boolean-field.component.html',
  styleUrls: ['./sort-by-boolean-field.component.scss'],
})
export class SortByBooleanFieldComponent implements OnChanges {
  @Input() queryParams: ParamMap;
  @Input() fragment: string | null;
  @Input() columnName: 'hasFeedback' = 'hasFeedback';
  @Input() columnDisplayName: string;
  @Input('setQueryParams') setQueryParams: (queryParams: any) => Promise<void>;

  activeSortOrder = '';
  activeSortColumn = '';
  activeValue = '';

  constructor(private router: Router, private route: ActivatedRoute) {}

  ngOnChanges(changes: SimpleChanges): void {
    this.activeSortOrder = changes.queryParams?.currentValue.get('sortOrder');
    this.activeSortColumn = changes.queryParams?.currentValue.get('column');
    this.activeValue = this.queryParams.get(this.columnName);
  }

  async sortByPropertyOnly(value: 'true' | 'false') {
    if (this.activeValue === value) {
      value = null;
    }
    const tableQueryParams = TableUtils.parseParams(this.queryParams);
    await this.setQueryParams({
      ...tableQueryParams,
      column: value === null ? null : this.columnName,
      sortOrder: null,
      start: 0,
      ...(this.columnName === 'hasFeedback' && {
        hasFeedback: value,
      }),
    });
  }
}
