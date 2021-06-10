import { SelectionModel } from '@angular/cdk/collections';
import { AfterViewInit, Directive, OnInit, ViewChild } from '@angular/core';
import { MatCheckbox } from '@angular/material/checkbox';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { merge } from 'rxjs';
import { tap } from 'rxjs/operators';
import { PagedResponse } from '../models/paged-response';

import { TableUtils } from '../utils/table.utils';

@UntilDestroy()
@Directive()
// tslint:disable-next-line:directive-class-suffix
export class DataTableComponent implements OnInit, AfterViewInit {
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;
  @ViewChild('masterToggleCheckbox') masterToggleCheckbox: MatCheckbox;

  data: any[];
  dataLength = 0;
  isLoading = false;
  error: any;

  activeSort;
  activeSortDirection;
  activePage = 0;
  activeLength = 25;
  pageSizeOptions = [10, 25, 50, 100];

  queryParams: ParamMap;
  displayedColumns: string[];

  selection = new SelectionModel<string>(true, []);
  isAllFromPageSelected = false;

  constructor(
    protected router: Router,
    protected route: ActivatedRoute,
    protected getData: (params) => Promise<PagedResponse<any>>
  ) {}

  ngOnInit() {
    this.route.queryParamMap.pipe(untilDestroyed(this)).subscribe((params) => {
      this.queryParams = params;
      this.handleParamsChanged();
    });
  }

  ngAfterViewInit() {
    merge(this.paginator.page, this.sort.sortChange)
      .pipe(
        tap(async () => {
          this.setPagingParams();
        }),
        untilDestroyed(this)
      )
      .subscribe();
  }

  masterToggle(event) {
    this.isAllFromPageSelected ? this.selection.clear() : this.data.forEach((row) => this.selection.select(row._id));
    this.isAllFromPageSelected = !this.isAllFromPageSelected;
  }

  toggleCheckbox(id) {
    this.selection.toggle(id);
    this.setMasterToggleState();
  }

  clearSelection() {
    this.selection.clear();
    this.masterToggleCheckbox.checked = false;
    this.masterToggleCheckbox.indeterminate = false;
    this.isAllFromPageSelected = false;
  }

  async setMasterToggleState() {
    if (!this.masterToggleCheckbox) return;
    const pageIds = this.data.map((user) => user._id);
    let intersect = false;
    let containsAllFromPage = true;
    for (const id of pageIds) {
      if (this.selection.isSelected(id)) {
        intersect = true;
      } else {
        containsAllFromPage = false;
      }
    }
    this.masterToggleCheckbox.checked = containsAllFromPage;
    this.masterToggleCheckbox.indeterminate = intersect && !containsAllFromPage;
    this.isAllFromPageSelected = containsAllFromPage;
  }

  async setPagingParams() {
    const queryParams = {
      start: this.paginator.pageIndex,
      length: this.paginator.pageSize,
      sortOrder: this.sort.direction,
      column: this.sort.active,
    };
    if (!queryParams.sortOrder) queryParams.column = '';
    await this.setQueryParams(queryParams);
  }

  async setQueryParams(queryParams) {
    await this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
      queryParamsHandling: 'merge',
    });
  }

  async handleParamsChanged() {
    const params = this.queryParams;
    const queryParams = TableUtils.parseParams(
      params,
      this.activePage,
      this.activeLength,
      this.activeSort,
      this.activeSortDirection
    );

    this.activePage = queryParams.start;
    this.activeLength = queryParams.length;
    TableUtils.setSortColumn(this.sort, this.activeSort);

    this.loadData(queryParams);
  }

  async loadData(params) {
    try {
      this.isLoading = true;
      const data = await this.getData(params);
      this.data = data.data;
      this.dataLength = data.total;
      this.setMasterToggleState();
    } catch (err) {
      console.error(err);
      this.error = err;
    } finally {
      this.isLoading = false;
    }
  }
}
