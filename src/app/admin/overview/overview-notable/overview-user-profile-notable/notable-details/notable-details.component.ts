import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Notable, NotableStatus } from 'src/app/shared/models/notable';
import { NotableService } from 'src/app/shared/services/notable.service';
import { ToastService } from 'src/app/shared/services/toast.service';
import { AddOrEditNotableComponent } from '../../add-or-edit-notable/add-or-edit-notable.component';
import { DeviceVerificationDialogComponent } from './device-verification-dialog/device-verification-dialog.component';
import { Applicant } from 'src/app/shared/models/applicant';
import { environment } from 'src/environments/environment';
import { ConfirmationService } from 'src/app/shared/services/confirmation.service';
import { AuthService } from 'src/app/shared/services/auth.service';
import { AdminType } from 'src/app/shared/models/admin';

export interface AddOrEditNotableProfileDialog {
  notable?: Notable;
  mode: 'add' | 'edit' | 'add-application';
  country?: string;
  applicant?: Applicant;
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
  consumerUrl = environment.consumerUrl;

  isGenerateQrLoading = false;

  constructor(
    private notableService: NotableService,
    private toast: ToastService,
    private dialog: MatDialog,
    private confirmService: ConfirmationService,
    public auth: AuthService
  ) {}

  ngOnChanges(changes: SimpleChanges): void {}

  async changeStatus(id: string, status: NotableStatus) {
    this.confirmService.confirm({
      title: 'Attention',
      message: `Are you sure you want to ${status === NotableStatus.active ? 'activate' : 'deactivate'} this notable?`,
      onSuccess: async () => {
        try {
          this.error = null;
          await this.notableService.updateOne(id, { status });
          this.toast.show('Notable updated');
        } catch (error) {
          this.error = error;
        }
      },
    });
  }

  async changeIsHidden(isHidden: boolean) {
    this.confirmService.confirm({
      title: 'Attention',
      message: `Are you sure you want to ${isHidden ? 'hide' : 'unhide'} this notable ${
        isHidden ? 'from' : 'on'
      } the supporter app homepage?`,
      onSuccess: async () => {
        try {
          this.error = null;
          await this.notableService.updateOne(this.notable._id, { isHidden });
          this.toast.show('Notable updated');
        } catch (error) {
          this.error = error;
        }
      },
    });
  }

  viewQr() {
    this.dialog.open(DeviceVerificationDialogComponent, {
      data: {
        deviceVerification: this.notable.deviceVerification,
        notableName: this.notable.fullName,
        notable: this.notable,
      },
      width: '560px',
      height: '620px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      autoFocus: false,
    });
  }

  async generateQr() {
    await this.generateDeviceVerification();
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

  get isSuperadmin() {
    return this.auth.user.type === AdminType.SUPERADMIN;
  }
}
