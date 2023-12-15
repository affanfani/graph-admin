import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AssetResponseDto } from '../../services/assets.service';
import { AssetType } from '../../models/asset';

export type IntroOutroPickerAsset = Pick<AssetResponseDto, 'key' | 'thumbnailKey' | 'url' | 'thumbnailUrl' | 'name'> & {
  width: number;
  height: number;
};

type BackgroundIntroOutroPickerDialogData = {
  assets: IntroOutroPickerAsset[];
  type: AssetType.backgroundIntroVideo | AssetType.backgroundOutroVideo;
};

@Component({
  selector: 'app-background-intro-outro-picker-dialog',
  templateUrl: './background-intro-outro-picker-dialog.component.html',
  styleUrls: ['./background-intro-outro-picker-dialog.component.scss'],
})
export class BackgroundIntroOutroPickerDialogComponent implements OnInit {
  AssetType = AssetType;

  constructor(
    public dialogRef: MatDialogRef<BackgroundIntroOutroPickerDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: BackgroundIntroOutroPickerDialogData
  ) {}

  ngOnInit(): void {}
}
