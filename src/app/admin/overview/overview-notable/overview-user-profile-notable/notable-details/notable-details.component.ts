import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Notable, NotableStatus } from 'src/app/shared/models/notable';
import { NotableService } from 'src/app/shared/services/notable.service';
import { ToastService } from 'src/app/shared/services/toast.service';
import { ConfirmationService } from '../../../../../shared/services/confirmation.service';
import { AddOrEditNotableComponent } from '../../add-or-edit-notable/add-or-edit-notable.component';
import { DeviceVerificationDialogComponent } from './device-verification-dialog/device-verification-dialog.component';

export interface AddOrEditNotableProfileDialog {
  notable?: Notable;
  mode: 'add' | 'edit';
}

@Component({
  selector: 'app-notable-details',
  templateUrl: './notable-details.component.html',
  styleUrls: ['./notable-details.component.scss'],
})
export class NotableDetailsComponent implements OnChanges {
  @Input() notable: Notable;

  error: any;
  notableStatus = NotableStatus;

  isGenerateQrLoading = false;
  isDeleteQrLoading = false;

  constructor(
    private notableService: NotableService,
    private toast: ToastService,
    private dialog: MatDialog,
    private confirmationService: ConfirmationService
  ) {}

  ngOnChanges(changes: SimpleChanges): void {}

  async changeUserStatus(id: string, status: NotableStatus) {
    try {
      this.error = null;
      await this.notableService.updateOne(id, { status });
      this.toast.show('User updated');
    } catch (error) {
      this.error = error;
    }
  }

  viewQr() {
    if (!this.notable.deviceVerification) return;
    this.dialog.open(DeviceVerificationDialogComponent, {
      data: {
        deviceVerification: this.notable.deviceVerification,
        notableName: this.notable.fullName,
      },
      width: '560px',
      height: '620px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      autoFocus: false,
    });
  }

  async generateQr() {
    if (this.notable.deviceVerification) {
      this.confirmationService.confirm({
        message:
          "Are you sure you want to generate a new QR verification code? This will overwrite the existing QR code and invalidate the notable's session.",
        onSuccess: async () => {
          await this.generateDeviceVerification();
        },
      });
    } else {
      await this.generateDeviceVerification();
    }
  }

  deleteQr() {
    this.confirmationService.confirm({
      message:
        "Are you sure you want to delete the active QR verification code? This will invalidate the notable's session.",
      onSuccess: async () => {
        try {
          this.isDeleteQrLoading = true;
          await this.notableService.deleteDeviceVerification(this.notable._id);
          this.notable.deviceVerification = null;
        } catch (error) {
          this.error = error;
        } finally {
          this.isDeleteQrLoading = false;
        }
      },
    });
  }

  async generateDeviceVerification() {
    try {
      this.isGenerateQrLoading = true;
      const result = await this.notableService.updateDeviceVerification(this.notable._id, {});
      this.notable.deviceVerification = result;
      this.viewQr();
    } catch (error) {
      this.error = error;
    } finally {
      this.isGenerateQrLoading = false;
    }
  }

  editProfile() {
    document.body.classList.add('hide-scrollbar');
    const data: AddOrEditNotableProfileDialog = {
      notable: this.notable,
      mode: 'edit',
    };
    this.dialog.open(AddOrEditNotableComponent, {
      width: '100vw',
      height: '100vh',
      maxWidth: '100vw',
      data,
    });
  }
}
