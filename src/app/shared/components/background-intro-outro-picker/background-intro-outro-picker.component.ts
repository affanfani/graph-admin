import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AssetStatus, AssetTab, AssetType } from '../../models/asset';
import { AssetResponseDto, AssetsService } from '../../services/assets.service';
import {
  BackgroundIntroOutroPickerDialogComponent,
  IntroOutroPickerAsset,
} from '../background-intro-outro-picker-dialog/background-intro-outro-picker-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { take } from 'rxjs';

@Component({
  selector: 'app-background-intro-outro-picker',
  templateUrl: './background-intro-outro-picker.component.html',
  styleUrls: ['./background-intro-outro-picker.component.scss'],
})
export class BackgroundIntroOutroPickerComponent implements OnInit {
  @Input() assetType: AssetType.backgroundIntroVideo | AssetType.backgroundOutroVideo;
  @Input() value: IntroOutroPickerAsset;
  @Input() assets: IntroOutroPickerAsset[];
  @Input() shouldDisableActions = false;

  @Output() valueChange = new EventEmitter<IntroOutroPickerAsset>();

  defaultAsset: IntroOutroPickerAsset;

  AssetType = AssetType;
  error: any;
  isLoading = false;

  constructor(private assetsService: AssetsService, private dialog: MatDialog) {}

  async ngOnInit() {
    try {
      this.isLoading = true;
      const resp = await Promise.all([
        this.assetsService.getDefault(this.assetType),
        this.assets
          ? undefined
          : this.assetsService.getAll({
              start: 0,
              length: 9999,
              assetType: this.assetType,
              assetTab: AssetTab.GENERAL,
            }),
      ]);

      if (resp[0].status === AssetStatus.SHOWING) {
        this.defaultAsset = resp[0];
      }

      if (!this.assets) {
        this.assets = resp[1].data.filter(
          (asset) => asset.status === AssetStatus.SHOWING
        ) as unknown as IntroOutroPickerAsset[];
      }

      if (this.defaultAsset && !this.value) {
        this.onAssetSelected(this.defaultAsset);
      }
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }

  async onAssetSelected(asset: IntroOutroPickerAsset) {
    this.value = asset;
    this.valueChange.emit(asset);
  }

  selectFromLibrary() {
    this.dialog
      .open(BackgroundIntroOutroPickerDialogComponent, {
        width: '80vw',
        maxWidth: '500px',
        data: {
          assets: this.assets,
        },
      })
      .afterClosed()
      .pipe(take(1))
      .subscribe((asset: IntroOutroPickerAsset) => {
        if (asset) {
          this.onAssetSelected(asset);
        }
      });
  }
}
