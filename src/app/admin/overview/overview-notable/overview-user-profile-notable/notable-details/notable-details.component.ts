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
  @Input() user: Notable;

  error: any;
  notableStatus = NotableStatus;
  deviceSerialNumber: string;

  isEditingQr = false;
  isGenerateQrReadonly = false;
  isGenerateQrLoading = false;
  isDeleteQrLoading = false;

  constructor(
    private notableService: NotableService,
    private toast: ToastService,
    private dialog: MatDialog,
    private confirmationService: ConfirmationService
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (this.user) {
      this.deviceSerialNumber = this.user?.deviceVerification?.deviceSerialNumber ?? '';
      this.isGenerateQrReadonly = !!this.deviceSerialNumber;
    }
  }

  async changeUserStatus(id: string, status: NotableStatus) {
    try {
      this.error = null;
      await this.notableService.updateOne(id, { status });
      this.toast.show('User updated');
    } catch (error) {
      this.error = error;
    }
  }

  cancelEdit() {
    this.isEditingQr = false;
    this.isGenerateQrReadonly = true;
    this.deviceSerialNumber = this.user.deviceVerification?.deviceSerialNumber ?? '';
  }

  editQr() {
    this.isEditingQr = true;
    this.isGenerateQrReadonly = false;
  }

  viewQr() {
    if (!this.user.deviceVerification) return;
    this.dialog.open(DeviceVerificationDialogComponent, {
      data: {
        deviceVerification: this.user.deviceVerification,
        notableName: this.user.fullName,
      },
      width: '560px',
      height: '620px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      autoFocus: false,
    });
  }

  async generateQr() {
    if (!this.isEditingQr) {
      return this.generateDeviceVerification();
    }
    this.confirmationService.confirm({
      message:
        'Are you sure you want to generate a new QR verification code? This will overwrite the existing QR code.',
      onSuccess: async () => {
        await this.generateDeviceVerification();
      },
    });
  }

  deleteQr() {
    this.confirmationService.confirm({
      message: 'Are you sure you want to delete the active QR verification code?',
      onSuccess: async () => {
        try {
          this.isDeleteQrLoading = true;
          await this.notableService.deleteDeviceVerification(this.user._id);
          this.user.deviceVerification = null;
          this.deviceSerialNumber = '';
          this.isEditingQr = false;
          this.isGenerateQrReadonly = false;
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
      const result = await this.notableService.updateDeviceVerification(this.user._id, {
        deviceSerialNumber: this.deviceSerialNumber,
      });
      this.isEditingQr = false;
      this.isGenerateQrReadonly = true;
      this.user.deviceVerification = result;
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
      notable: this.user,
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
