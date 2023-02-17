import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { AssetType } from '../../../../../shared/models/asset';
import { Notable } from '../../../../../shared/models/notable';
import { AssetResponseDto, AssetsService, NotableAssets } from '../../../../../shared/services/assets.service';
import { BrushDefinition, Constants } from '../../../../../shared/utils/constants';

@Component({
  selector: 'app-notable-select-asset-dialog',
  templateUrl: './notable-select-asset-dialog.component.html',
  styleUrls: ['./notable-select-asset-dialog.component.scss'],
})
export class NotableSelectAssetDialogComponent implements OnInit {
  titles = {
    [AssetType.audio]: 'soundtrack',
    [AssetType.backgroundVideo]: 'background',
    [AssetType.brush]: 'brush',
  };

  brushes = Constants.brushes;
  AssetType = AssetType;
  assets?: NotableAssets;
  isLoading = false;
  error: any;

  constructor(
    public dialogRef: MatDialogRef<NotableSelectAssetDialogComponent>,
    private assetsService: AssetsService,
    @Inject(MAT_DIALOG_DATA) public data: { notable: Notable; assetType: AssetType }
  ) {}

  async ngOnInit() {
    if (this.data.assetType === AssetType.brush) return;

    try {
      this.isLoading = true;
      this.assets = await this.assetsService.getByNotableId(this.data.notable._id);
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }

  select(item: AssetResponseDto | BrushDefinition) {
    this.dialogRef.close(item);
  }
}
