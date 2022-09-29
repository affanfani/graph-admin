import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { SoundtrackAssetsCategory, SoundtrackCategoryService } from '../../services/soundtrack-category.service';
import { TableUtils } from '../../utils/table.utils';
import { EditSoundtracksCategoriesDialogComponent } from '../edit-soundtracks-categories-dialog/edit-soundtracks-categories-dialog.component';
import { EditSoundtracksCategoriesDialogData } from '../select-soundtrack-category-header/select-soundtrack-category-header.component';

@Component({
  selector: 'app-sort-by-category',
  templateUrl: './sort-by-category.component.html',
  styleUrls: ['./sort-by-category.component.scss'],
})
export class SortByCategoryComponent implements OnInit, OnChanges {
  @Input() queryParams: ParamMap;
  @Input() fragment: string | null;
  @Input() columnName: string;
  @Input() columnDisplayName: string;
  @Input() soundtrackCategoriesInput: SoundtrackAssetsCategory[] = [];
  @Input('setQueryParams') setQueryParams: (queryParams: any) => Promise<void>;

  activeSortOrder = '';
  activeSortColumn = '';

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    public dialog: MatDialog,
    private soundtrackCategoryService: SoundtrackCategoryService
  ) {
    // router and route are needed in setQueryParams method on DataTableComponent
    soundtrackCategoryService.hasSavedChanges = false;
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
    if (this.activeSortOrder === sortOrder && this.activeSortColumn === this.columnName) {
      sortOrder = '';
    }
    const tableQueryParams = TableUtils.parseParams(this.queryParams);
    await this.setQueryParams({ ...tableQueryParams, column: this.columnName, sortOrder });
  }

  openEditCategoriesDialog() {
    const data: EditSoundtracksCategoriesDialogData = {
      showCloseIcon: false,
      soundtrackCategories: this.soundtrackCategoriesInput,
    };
    this.dialog.open(EditSoundtracksCategoriesDialogComponent, {
      width: '480px',
      data,
      autoFocus: true,
    });
  }
}
