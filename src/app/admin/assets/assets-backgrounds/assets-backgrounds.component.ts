import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { AddAdminDialogComponent } from 'src/app/shared/components/add-admin-dialog/add-admin-dialog.component';
import { DataTableComponent } from 'src/app/shared/components/data-table.component';
import { Asset, AssetStatus } from 'src/app/shared/models/asset';
import { AssetsService } from 'src/app/shared/services/asset.service';
import { TabService } from 'src/app/shared/services/tab.service';
import { Constants } from 'src/app/shared/utils/constants';

@UntilDestroy()
@Component({
  selector: 'app-assets-backgrounds',
  templateUrl: './assets-backgrounds.component.html',
  styleUrls: ['./assets-backgrounds.component.scss'],
})
export class AssetsBackgroundsComponent extends DataTableComponent<Asset> implements OnInit {
  assetStatus = AssetStatus;
  error: any;
  displayedColumns = ['select', 'name', 'preview', 'status', 'notableId', 'createdAt'];

  constructor(private assetsService: AssetsService, public tabService: TabService, public dialog: MatDialog) {
    super(assetsService, Constants.assetsTabs.backgrounds);
  }

  async ngOnInit() {
    super.ngOnInit();

    this.assetsService
      .dataChanged$()
      .pipe(untilDestroyed(this))
      .subscribe(() => {
        this.reloadData();
      });
  }

  openAddAdminDialog() {
    this.dialog.open(AddAdminDialogComponent, {
      width: '560px',
      data: {
        profilePictureUrl: '',
        firstName: '',
        lastName: '',
        email: '',
      },
    });
  }
}
