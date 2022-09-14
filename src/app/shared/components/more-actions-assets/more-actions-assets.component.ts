import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SelectionModel } from '@angular/cdk/collections';
import { AdminUserService } from '../../services/admin-user.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { ViewAsService } from '../../services/view-as.service';
import { TabService } from '../../services/tab.service';
import { AdminStatus, AdminType, AdminTypeAll, Admin } from '../../models/admin';
import { MatDialog } from '@angular/material/dialog';
import { Asset, AssetStatus } from '../../models/asset';
import { AssetsService } from '../../services/assets.service';
import { ConfirmationDialogComponent } from '../confirmation-dialog/confirmation-dialog.component';
import { AssetType } from '../upload-assets-dialog/upload-assets-dialog.component';

@Component({
  selector: 'app-more-actions-assets',
  templateUrl: './more-actions-assets.component.html',
  styleUrls: ['./more-actions-assets.component.scss'],
})
export class MoreActionsAssetsComponent implements OnInit {
  error: any;
  assetStatus = AssetStatus;

  @Input() isLoading = false;
  @Input() selection: SelectionModel<string>;
  @Input() selectedId: string;
  @Input() selectedItem: Asset;
  @Input() isOnTableView = false;
  @Input('clearSelection') clearSelection: () => void;

  loggedInUser: Admin;

  constructor(
    public route: ActivatedRoute,
    public router: Router,
    private toast: ToastService,
    private authService: AuthService,
    public tabService: TabService,
    private assetsService: AssetsService,
    public dialogConfirmation: MatDialog
  ) {}

  async ngOnInit() {
    this.loggedInUser = this.authService.user;
  }

  async changeAssetStatus(status: AssetStatus) {
    try {
      this.error = null;
      this.isLoading = true;

      await this.assetsService.updateOne(this.selectedId, { status });

      this.toast.show('Asset updated');
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }

  async changeAssetName() {
    try {
      this.error = null;
      this.isLoading = true;
      // await this.assetsService.updateOne(this.selectedId, { name });
      // this.toast.show('Asset updated');
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }

  async deleteAsset() {
    try {
      this.error = null;
      this.isLoading = true;
      this.prepareDeletion();
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }

  private prepareDeletion() {
    let title = `Remove ${this.selectedItem.name} from `;
    const message = 'This action cannot be undone.';
    let actionMessage = 'Delete ';
    switch (this.selectedItem.type) {
      case AssetType.audio:
        title += 'soundtracks';
        actionMessage += 'soundtrack';
        break;
      case AssetType.video:
        title += 'video files';
        actionMessage += 'video';
        break;
      case AssetType.brush:
        title += 'brush files';
        actionMessage += 'brush';
        break;

      default:
        break;
    }
    title += '?';
    this.openConfirmationDialogSingleDelete(title, message, actionMessage, 'warn');
  }

  openConfirmationDialogSingleDelete(title: string, message: string, actionMessage: string, color: 'warn' | 'info') {
    let dialogConfirmationRef = this.dialogConfirmation.open(ConfirmationDialogComponent, {
      data: {
        title,
        message,
        actionMessage,
        color,
      },
      autoFocus: false,
      restoreFocus: false,
    });

    dialogConfirmationRef.afterClosed().subscribe(async (result: boolean) => {
      if (!result) return;
      await this.assetsService.deleteOne(this.selectedId);
      this.afterAssetDelete();
      this.toast.show('Asset deleted');
    });
  }

  async bulkChangeAssetStatus(status: AssetStatus) {
    try {
      this.error = null;
      this.isLoading = true;

      await this.assetsService.updateManyStatus(this.selection.selected, status);
      this.toast.show('Assets updated');
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }

  async bulkDeleteAsset() {
    try {
      this.error = null;
      this.isLoading = true;
      const title = 'Remove all selected assets?';
      const message = 'This action cannot be undone.';
      const actionMessage = 'Delete all';
      this.openConfirmationDialogBulkDelete(title, message, actionMessage, 'warn');
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }

  openConfirmationDialogBulkDelete(title: string, message: string, actionMessage: string, color: 'warn' | 'info') {
    let dialogConfirmationRef = this.dialogConfirmation.open(ConfirmationDialogComponent, {
      data: {
        title,
        message,
        actionMessage,
        color,
      },
      autoFocus: false,
      restoreFocus: false,
    });

    dialogConfirmationRef.afterClosed().subscribe(async (result: boolean) => {
      if (!result) return;
      await this.assetsService.deleteMany(this.selection.selected);
      this.afterAssetDelete();
      this.toast.show('Assets deleted');
    });
  }

  private afterAssetDelete() {
    this.clearSelection();
  }
}
