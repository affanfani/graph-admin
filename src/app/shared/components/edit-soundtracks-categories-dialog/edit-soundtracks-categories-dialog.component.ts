import { Component, ElementRef, Inject, OnInit, ViewChild } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import {
  SoundtrackAssetsCategory,
  SoundtrackAssetsCategoryUpdate,
  SoundtrackCategoryService,
} from '../../services/soundtrack-category.service';
import { ToastService } from '../../services/toast.service';
import { EditSoundtracksCategoriesDialogData } from '../select-soundtrack-category-header/select-soundtrack-category-header.component';
import { AssetType } from '../upload-assets-dialog/upload-assets-dialog.component';

@Component({
  selector: 'app-edit-soundtracks-categories-dialog',
  templateUrl: './edit-soundtracks-categories-dialog.component.html',
  styleUrls: ['./edit-soundtracks-categories-dialog.component.scss'],
})
export class EditSoundtracksCategoriesDialogComponent implements OnInit {
  @ViewChild('categoryInput') categoryInput: ElementRef<HTMLInputElement>;
  @ViewChild('categoryDisplay') categoryDisplay: ElementRef<HTMLInputElement>;

  isLoading = false;
  isAddingCategory = false;
  shouldDisplayActions = false;
  assetType = AssetType;
  displayedCategories: SoundtrackAssetsCategory[] = [];
  pendingSaveCategories: string[] = [];
  pendingUpdateCategories: SoundtrackAssetsCategoryUpdate[] = [];
  deletedCategoriesIds: string[] = [];

  constructor(
    public soundtrackCategoryService: SoundtrackCategoryService,
    public dialogRef: MatDialogRef<EditSoundtracksCategoriesDialogComponent>,
    private toastService: ToastService,
    @Inject(MAT_DIALOG_DATA) public data: EditSoundtracksCategoriesDialogData
  ) {
    this.displayedCategories = [...data.soundtrackCategories];
  }

  ngOnInit(): void {}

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

  saveRenameCategory(newName: string, index: number, isFromPending: boolean) {
    if (isFromPending) {
      this.pendingSaveCategories[index] = newName;
      return;
    }
    this.pendingUpdateCategories.push({
      id: this.displayedCategories[index]._id,
      name: newName,
    });
    this.displayedCategories[index].name = newName;
  }

  removeCategory(event, index: number, isFromPending: boolean) {
    if (isFromPending) {
      this.pendingSaveCategories.splice(index, 1);
      return;
    }
    this.deletedCategoriesIds.push(this.displayedCategories[index]._id);
    this.displayedCategories.splice(index, 1);
  }

  async saveChanges() {
    try {
      this.isLoading = true;
      if (this.pendingSaveCategories.length) {
        await this.soundtrackCategoryService.addOne({ categories: this.pendingSaveCategories });
      }
      if (this.deletedCategoriesIds.length) {
        await this.soundtrackCategoryService.deleteMany(this.deletedCategoriesIds);
      }
      if (this.pendingUpdateCategories.length) {
        await Promise.all(
          this.pendingUpdateCategories.map(async (item) => {
            await this.soundtrackCategoryService.updateOne(item.id, { name: item.name });
          })
        );
      }
      this.toastService.showSuccess('Soundtracks categories updated');
    } catch (error) {
      this.toastService.showError(error);
    } finally {
      this.isLoading = false;
      this.dialogRef.close();
    }
  }
}
