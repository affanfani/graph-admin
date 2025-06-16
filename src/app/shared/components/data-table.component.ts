import { SelectionModel } from '@angular/cdk/collections';
import { AfterViewInit, Directive, OnInit, ViewChild } from '@angular/core';
import { MatCheckbox } from '@angular/material/checkbox';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { merge } from 'rxjs';
import { tap } from 'rxjs/operators';
import { AppInjector } from 'src/app/app.module';
import { PagedResponse } from '../models/paged-response';
import { TableQueryParams } from '../models/table-query-params';
import { CrudService } from '../services/crud.service';
import { TableUtils } from '../utils/table.utils';

@UntilDestroy()
@Directive()
export abstract class DataTableComponent<T> implements OnInit, AfterViewInit {
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;
  @ViewChild('masterToggleCheckbox') masterToggleCheckbox: MatCheckbox;

  data: any[];
  dataLength = 0;
  isLoading = false;
  error: any;
  expandedRow: T | undefined = undefined;
  expandedElement: T | undefined = undefined;

  activeSort;
  activeSortDirection;
  activePage = 0;
  activeLength = 25;
  pageSizeOptions = [10, 25, 50, 100];

  queryParams: ParamMap;
  displayedColumns: string[];

  selection = new SelectionModel<string>(true, []);
  selectedId: string;
  selectedItem: T;
  selectedItems: (T & { __rowId: string })[] = [];
  isAllFromPageSelected = false;

  protected router: Router;
  protected route: ActivatedRoute;

  constructor(
    private service: CrudService<T>,
    private fragment: string | null = null,
    private ignoreFetchItem = false,
    private singleCheckboxSelection = false
  ) {
    this.router = AppInjector.get(Router);
    this.route = AppInjector.get(ActivatedRoute);
  }

  ngOnInit() {
    this.route.queryParamMap.pipe(untilDestroyed(this)).subscribe((params) => {
      this.queryParams = params;
      this.expandedElement = undefined;
      this.expandedRow = undefined;
      this.reloadData();
    });
  }

  ngAfterViewInit() {
    if (!this.paginator?.page || !this.sort?.sortChange) return;
    // merge(this.paginator?.page, this.sort?.sortChange)
    //   .pipe(
    //     tap(async () => {
    //       this.setPagingParams();
    //     }),
    //     untilDestroyed(this)
    //   )
    //   .subscribe();
    this.paginator?.page.pipe(untilDestroyed(this)).subscribe(async () => {
      await this.setPagingParams();
    });
    this.sort?.sortChange.pipe(untilDestroyed(this)).subscribe(async () => {
      await this.setSortParams();
    });
  }

  async masterToggle(event) {
    this.isAllFromPageSelected ? this.selection.clear() : this.data.forEach((row) => this.selection.select(row._id));
    this.isAllFromPageSelected = !this.isAllFromPageSelected;
    if (this.selection.selected.length === 1) {
      this.selectedId = this.selection.selected[0];
      await this.reloadSelectedItem();
    }
  }

  toggleCheckbox(id) {
    // If we only admit single checkbox selection,
    // if same checkbox is selected, clear selection
    // otherwise toggle checkbox

    if (this.singleCheckboxSelection && this.selection.selected.length === 1 && id === this.selection.selected[0]) {
      this.selection.clear();
    } else {
      if (this.singleCheckboxSelection) {
        this.selection.clear();
      }
      this.selection.toggle(id);
    }
    this.setMasterToggleState();
  }

  clearSelection() {
    this.selection.clear();
    this.selectedItems = [];
    if (this.masterToggleCheckbox) {
      this.masterToggleCheckbox.checked = false;
      this.masterToggleCheckbox.indeterminate = false;
    }
    this.isAllFromPageSelected = false;
  }

  async setMasterToggleState() {
    if (!this.masterToggleCheckbox) return;
    const pageIds = this.data?.map((user) => user._id) || [];
    let intersect = false;
    let containsAllFromPage = true;
    for (const id of pageIds) {
      if (this.selection.isSelected(id)) {
        intersect = true;
      } else {
        containsAllFromPage = false;
      }
    }
    // if no data is available in table, this condition prevents master checkbox to be checked
    this.masterToggleCheckbox.checked = pageIds.length ? containsAllFromPage : false;
    this.masterToggleCheckbox.indeterminate = intersect && !containsAllFromPage;
    this.isAllFromPageSelected = containsAllFromPage;
  }

  async setPagingParams() {
    const queryParams = {
      start: this.paginator.pageIndex,
      length: this.paginator.pageSize,
      // sortOrder: this.sort.direction,
      // column: this.sort.active,
    };
    // if (!queryParams.sortOrder) queryParams.column = '';
    await this.setQueryParams(queryParams);
  }

  async setSortParams() {
    const queryParams = {
      start: 0,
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
      ...(this.fragment && { fragment: this.fragment }),
    });
  }

  async reloadData() {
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

    try {
      this.isLoading = true;
      await this.reloadSelectedItem();
      const data = await this.fetchData(queryParams);
      console.log("data",data)
      this.data = data.data;
      this.dataLength = data.total;
      this.setMasterToggleState();
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }

  fetchData(params: TableQueryParams): Promise<PagedResponse<T>> {
    return this.service.getAll(params);
  }

  async reloadSelectedItem() {
    // reload item to proper display change status buttons on single selection
    if (!this.fragment || !this.selectedId) {
      return;
    }

    if (!this.ignoreFetchItem) {
      this.selectedItem = await this.service.getOne(this.selectedId);
    }
  }

  async handleClickSelect(event, rowId: string, item?: T) {
    event.stopPropagation();

    this.selectedId = rowId;
    if (item) {
      // populate selectedItem when ignoreFetchItem is true on reloadSelectedItem() method
      this.selectedItem = item;
      this.selectedItems.push({ __rowId: rowId, ...item });
    }

    // when user unchecks a box, then move selectedId to the existent checked box
    if (this.selection.selected && this.selection.selected.length === 2) {
      const index = this.selection.selected[0] === rowId ? 1 : this.selection.selected[1] === rowId ? 0 : -1;
      if (index !== -1) {
        this.selectedId = this.selection.selected[index];
      }
    }

    if (this.selection.isSelected(rowId)) {
      this.selectedItems = this.selectedItems.filter((item) => item.__rowId !== rowId);
    }

    await this.reloadSelectedItem();
  }
}
