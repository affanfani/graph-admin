import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { TableUtils } from '../../utils/table.utils';

@Component({
  selector: 'app-filter-by-applicant-work-before',
  templateUrl: './filter-by-applicant-work-before.component.html',
  styleUrls: ['./filter-by-applicant-work-before.component.scss'],
})
export class FilterByApplicantWorkedBeforeComponent implements OnChanges {
  @Input() queryParams: ParamMap;
  @Input() fragment: string | null;
  @Input() columnName: string;
  @Input() columnDisplayName: string;
  @Input('setQueryParams') setQueryParams: (queryParams: any) => Promise<void>;

  hasWorkedHereBefore = undefined;

  constructor(private router: Router, private route: ActivatedRoute) {
    // router and route are needed in setQueryParams method on DataTableComponent
  }

  ngOnChanges(changes: SimpleChanges): void {
    const hasWorkedHereBefore = this.queryParams.get('hasWorkedHereBefore');
    this.hasWorkedHereBefore = hasWorkedHereBefore && !!hasWorkedHereBefore.valueOf().toString()
      ? this.queryParams.get('hasWorkedHereBefore').toString() === 'true'
      : undefined;
  }

  async filterBy(hasWorkedHereBefore: boolean | '') {
    if (this.hasWorkedHereBefore === hasWorkedHereBefore) {
      hasWorkedHereBefore = null;
    }
    const tableQueryParams = TableUtils.parseParams(this.queryParams);
    await this.setQueryParams({
      ...tableQueryParams,
      column: this.columnName,
      sortOrder: null,
      hasWorkedHereBefore,
    });
  }
}
