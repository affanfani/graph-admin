/**
 * Generic Table Component
 * 
 * A reusable table component that can handle different data types and unique actions
 * across all overview tables through configuration-driven approach.
 */

import { 
  Component, 
  Input, 
  Output, 
  EventEmitter, 
  OnInit, 
  OnChanges, 
  SimpleChanges, 
  ViewChild, 
  TemplateRef,
  ChangeDetectorRef,
  OnDestroy,
  AfterViewInit
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { SelectionModel } from '@angular/cdk/collections';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

import { 
  GenericTableConfig, 
  ColumnConfig, 
  ActionConfig, 
  ActionContext,
  TableActionEvent,
  TableSelectionEvent,
  TableSortEvent,
  TableFilterEvent,
  BadgeColorConfig,
  COMMON_BADGE_COLORS
} from './generic-table-config.interface';

@UntilDestroy()
@Component({
  selector: 'app-generic-table',
  templateUrl: './generic-table.component.html',
  styleUrls: ['./generic-table.component.scss']
})
export class GenericTableComponent<T> implements OnInit, OnChanges, OnDestroy, AfterViewInit {
  @Input() config!: GenericTableConfig<T>;
  @Input() data: T[] = [];
  @Input() isLoading = false;
  @Input() totalCount = 0;
  @Input() pageSize = 25;
  @Input() pageIndex = 0;
  @Input() pageSizeOptions = [10, 25, 50, 100];
  @Input() searchValue = '';
  @Input() sortColumn = '';
  @Input() sortDirection: 'asc' | 'desc' = 'asc';
  @Input() customRenderers: { [key: string]: TemplateRef<any> } = {};
  @Input() customData: { [key: string]: any } = {};

  @Output() actionExecuted = new EventEmitter<TableActionEvent<T>>();
  @Output() selectionChanged = new EventEmitter<TableSelectionEvent<T>>();
  @Output() sortChanged = new EventEmitter<TableSortEvent>();
  @Output() filterChanged = new EventEmitter<TableFilterEvent>();
  @Output() pageChanged = new EventEmitter<{pageIndex: number, pageSize: number}>();
  @Output() searchChanged = new EventEmitter<string>();
  @Output() refreshRequested = new EventEmitter<void>();

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  // Internal state
  selection = new SelectionModel<string>(true, []);
  displayedColumns: string[] = [];
  filteredData: T[] = [];
  searchSubject = new Subject<string>();
  
  // Badge color configuration
  badgeColors: BadgeColorConfig = COMMON_BADGE_COLORS;

  constructor(
    private cdr: ChangeDetectorRef,
    private dialog: MatDialog
  ) {
    // Setup search debouncing
    this.searchSubject
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        untilDestroyed(this)
      )
      .subscribe(searchTerm => {
        this.searchChanged.emit(searchTerm);
      });
  }

  ngOnInit(): void {
    this.initializeTable();
  }

  ngAfterViewInit(): void {
    // Set initial sort state if provided
    if (this.sort && this.sortColumn) {
      this.sort.sort({
        id: this.sortColumn,
        start: this.sortDirection,
        disableClear: false
      });
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    console.log('Generic table - ngOnChanges:', changes);
    
    if (changes['config'] || changes['data']) {
      this.initializeTable();
    }
    
    if (changes['data']) {
      this.updateFilteredData();
    }
  }

  ngOnDestroy(): void {
    this.searchSubject.complete();
  }

  private initializeTable(): void {
    if (!this.config) return;

    // Set up displayed columns
    this.displayedColumns = this.config.columns
      .filter(col => !col.hidden)
      .map(col => col.key as string);

    // Add selection column if enabled
    if (this.config.features.selection) {
      this.displayedColumns.unshift('select');
    }

    this.updateFilteredData();
  }

  private updateFilteredData(): void {
    this.filteredData = [...this.data];
    console.log('Generic table - updateFilteredData:', {
      data: this.data,
      filteredData: this.filteredData,
      displayedColumns: this.displayedColumns
    });
  }

  // Selection methods
  isAllSelected(): boolean {
    const numSelected = this.selection.selected.length;
    const numRows = this.filteredData.length;
    return numSelected === numRows && numRows > 0;
  }

  masterToggle(): void {
    if (this.isAllSelected()) {
      this.selection.clear();
    } else {
      this.filteredData.forEach(row => {
        const id = this.getItemId(row);
        if (id) {
          this.selection.select(id);
        }
      });
    }
    this.emitSelectionChange();
    // Trigger change detection
    this.cdr.detectChanges();
  }

  toggleRow(row: T): void {
    const id = this.getItemId(row);
    if (id) {
      this.selection.toggle(id);
      this.emitSelectionChange();
      // Trigger change detection
      this.cdr.detectChanges();
    }
  }

  isRowSelected(row: T): boolean {
    const id = this.getItemId(row);
    return id ? this.selection.isSelected(id) : false;
  }

  private getItemId(item: T): string | null {
    // Try common ID field names
    const idFields = ['_id', 'id', 'Id', 'ID'];
    for (const field of idFields) {
      if (item && typeof item === 'object' && field in item) {
        return (item as any)[field];
      }
    }
    return null;
  }

  private emitSelectionChange(): void {
    const selectedItems = this.data.filter(item => {
      const id = this.getItemId(item);
      return id ? this.selection.isSelected(id) : false;
    });

    this.selectionChanged.emit({
      selected: selectedItems,
      selectedIds: this.selection.selected,
      isAllSelected: this.isAllSelected()
    });
  }

  // Action methods
  executeAction(action: ActionConfig<T>, items: T[]): void {
    if (action.disabled) return;

    // Check conditions
    if (action.condition && items.length > 0 && !action.condition(items[0])) {
      return;
    }

    // Blur the currently focused element to prevent ARIA accessibility issues
    if (document.activeElement && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    // Show confirmation if required
    if (action.requiresConfirmation) {
      this.showConfirmation(action.confirmationMessage || `Are you sure you want to ${action.label.toLowerCase()}?`, () => {
        this.performAction(action, items);
      });
    } else {
      this.performAction(action, items);
    }
  }

  private performAction(action: ActionConfig<T>, items: T[]): void {
    const context: ActionContext<T> = {
      selection: this.selection,
      data: this.data,
      service: this.config.service,
      component: this
    };

    try {
      action.handler(items, context);
      
      this.actionExecuted.emit({
        action: action.label,
        items: items,
        context: context
      });
    } catch (error) {
      console.error(`Error executing action ${action.label}:`, error);
    }
  }

  private showConfirmation(message: string, onConfirm: () => void): void {
    // You can implement a confirmation dialog here
    // For now, we'll use browser confirm
    if (confirm(message)) {
      onConfirm();
    }
  }

  // Sorting methods
  onSortChange(event: any): void {
    this.sortChanged.emit({
      column: event.active,
      direction: event.direction
    });
  }

  // Pagination methods
  onPageChange(event: any): void {
    this.pageChanged.emit({
      pageIndex: event.pageIndex,
      pageSize: event.pageSize
    });
  }

  // Search methods
  onSearchChange(searchTerm: string): void {
    this.searchSubject.next(searchTerm);
  }

  // Utility methods
  getColumnConfig(key: string): ColumnConfig<T> | undefined {
    return this.config.columns.find(col => col.key === key);
  }

  getBadgeColor(value: any): string {
    if (typeof value === 'string') {
      return this.badgeColors[value.toLowerCase()] || this.badgeColors['default'] || 'primary';
    }
    return this.badgeColors['default'] || 'primary';
  }

  getCellValue(row: T, column: ColumnConfig<T>): any {
    const value = (row as any)[column.key];
    
    // Handle nested properties (e.g., 'user.email')
    if (column.key.toString().includes('.')) {
      return this.getNestedValue(row, column.key.toString());
    }
    
    return value;
  }

  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  // Custom renderer methods
  hasCustomRenderer(column: ColumnConfig<T>): boolean {
    return column.type === 'custom' && !!column.customRenderer;
  }

  getCustomRenderer(column: ColumnConfig<T>): TemplateRef<any> | null {
    if (!this.hasCustomRenderer(column)) return null;
    return this.customRenderers[column.customRenderer!] || null;
  }

  // Refresh method
  refresh(): void {
    this.refreshRequested.emit();
  }

  // Clear selection
  clearSelection(): void {
    this.selection.clear();
    this.emitSelectionChange();
  }

  // Get selected items
  getSelectedItems(): T[] {
    return this.data.filter(item => {
      const id = this.getItemId(item);
      return id ? this.selection.isSelected(id) : false;
    });
  }

  // Get selected IDs
  getSelectedIds(): string[] {
    return this.selection.selected;
  }

  // Check if any items are selected
  hasSelection(): boolean {
    return this.selection.hasValue();
  }

  // Get selection count
  getSelectionCount(): number {
    return this.selection.selected.length;
  }

  // Helper methods for template actions
  onAddButtonClick(): void {
    // This will be handled by the parent component through actionExecuted event
    this.actionExecuted.emit({
      action: 'Add',
      items: [],
      context: {
        selection: this.selection,
        data: this.data,
        service: this.config.service,
        component: this
      }
    });
  }

  onToggleTrending(row: T): void {
    // This will be handled by the parent component through actionExecuted event
    this.actionExecuted.emit({
      action: 'Toggle Trending',
      items: [row],
      context: {
        selection: this.selection,
        data: this.data,
        service: this.config.service,
        component: this
      }
    });
  }

  onToggleBoolean(row: T): void {
    // This will be handled by the parent component through actionExecuted event
    this.actionExecuted.emit({
      action: 'Toggle',
      items: [row],
      context: {
        selection: this.selection,
        data: this.data,
        service: this.config.service,
        component: this
      }
    });
  }
}
