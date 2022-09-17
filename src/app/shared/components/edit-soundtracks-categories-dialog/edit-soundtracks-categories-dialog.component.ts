import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { EditSoundtracksCategoriesDialogData } from '../select-soundtrack-category-header/select-soundtrack-category-header.component';

@Component({
  selector: 'app-edit-soundtracks-categories-dialog',
  templateUrl: './edit-soundtracks-categories-dialog.component.html',
  styleUrls: ['./edit-soundtracks-categories-dialog.component.scss'],
})
export class EditSoundtracksCategoriesDialogComponent implements OnInit {
  isLoading = false;

  constructor(
    public dialogRef: MatDialogRef<EditSoundtracksCategoriesDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: EditSoundtracksCategoriesDialogData
  ) {}

  ngOnInit(): void {}

  closeDialog() {
    this.dialogRef.close();
  }

  saveChanges() {}
}
