import { CdkDragDrop } from '@angular/cdk/drag-drop';
import { AfterContentInit, AfterViewInit, Component, ElementRef, Inject, OnInit, ViewChild } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { SoundtrackCategoryService } from '../../services/soundtrack-category.service';
import { EditSoundtracksCategoriesDialogData } from '../select-soundtrack-category-header/select-soundtrack-category-header.component';

@Component({
  selector: 'app-edit-soundtracks-categories-dialog',
  templateUrl: './edit-soundtracks-categories-dialog.component.html',
  styleUrls: ['./edit-soundtracks-categories-dialog.component.scss'],
})
export class EditSoundtracksCategoriesDialogComponent implements OnInit, AfterViewInit, AfterContentInit {
  @ViewChild('categoryInput') categoryInput: ElementRef<HTMLInputElement>;
  @ViewChild('categoryDisplay') categoryDisplay: ElementRef<HTMLInputElement>;

  isLoading = false;
  isAddingCategory = false;
  shouldDisplayActions = false;
  isRenamingCategory = false;
  pendingSaveCategories: string[] = [];
  categoryDisplayInputSize: number = 1;

  constructor(
    public soundtrackCategoryService: SoundtrackCategoryService,
    public dialogRef: MatDialogRef<EditSoundtracksCategoriesDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: EditSoundtracksCategoriesDialogData
  ) {}

  ngOnInit(): void {}

  ngAfterViewInit() {
    this.categoryDisplayInputSize = this.categoryDisplay.nativeElement.value?.length || 1;
  }

  ngAfterContentInit(): void {}

  closeDialog() {
    this.dialogRef.close();
  }

  prepareAddCategory() {
    this.isAddingCategory = true;
    this.shouldDisplayActions = true;
  }

  cancelPrepareAddCategory() {
    this.isAddingCategory = false;
  }

  savePrepareAddCategory() {
    this.pendingSaveCategories = [this.categoryInput.nativeElement.value, ...this.pendingSaveCategories];
    this.shouldDisplayActions = false;
    this.isAddingCategory = false;
  }

  saveRenameCategory(index: number) {
    // this.mergedCategories[index].name = this.categoryDisplay.nativeElement.value;
    this.isRenamingCategory = false;
  }

  cancelRenameCategory() {
    this.isRenamingCategory = false;
  }

  renameCategory() {
    this.isRenamingCategory = true;
  }

  async saveChanges() {
    await this.soundtrackCategoryService.addOne({ categories: this.pendingSaveCategories });
    this.dialogRef.close();
  }

  drop(event: CdkDragDrop<string[]>) {
    // moveItemInArray(this.data, event.previousIndex, event.currentIndex);
  }
}
