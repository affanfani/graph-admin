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
  isConferenceModeLoading = false;
  isQuickPurchaseLoading = false;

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

  // Check if conference mode is enabled from feature flags
  isConferenceModeEnabled(): boolean {
    const conferenceModeFlag = this.notable?.featureFlags?.find(
      flag => flag.featureFlag === 'conferenceMode'
    );
    return conferenceModeFlag?.version === 1;
  }

  toggleConferenceMode(): void {
    const currentMode = this.isConferenceModeEnabled();
    const newMode = !currentMode;
    const action = newMode ? 'enable' : 'disable';
    
    // Show confirmation dialog
    this.confirmService.confirm({
      title: `${action.charAt(0).toUpperCase() + action.slice(1)} Conference Mode`,
      message: `Are you sure you want to ${action} conference mode for the note app? This will ${newMode ? 'enable' : 'disable'} conference features for this notable.`,
      actionMessage: action.charAt(0).toUpperCase() + action.slice(1),
      onSuccess: () => {
        this.updateConferenceMode(newMode);
      }
    });
  }

  updateConferenceMode(conferenceMode: boolean): void {
    this.isConferenceModeLoading = true;
    
    // Update the feature flag locally
    const newVersion = conferenceMode ? 1 : 0;
    const conferenceModeFlag = this.notable.featureFlags?.find(
      flag => flag.featureFlag === 'conferenceMode'
    );
    
    if (conferenceModeFlag) {
      conferenceModeFlag.version = newVersion;
    } else {
      // If flag doesn't exist, create it
      if (!this.notable.featureFlags) {
        this.notable.featureFlags = [];
      }
      this.notable.featureFlags.push({
        featureFlag: 'conferenceMode',
        version: newVersion
      });
    }
    
    this.notableService.updateConferenceMode(this.notable._id, conferenceMode)
      .then(() => {
        this.isConferenceModeLoading = false;
        // Show success message
        this.toast.show(
          `Conference mode ${conferenceMode ? 'enabled' : 'disabled'} successfully`
        );
      })
      .catch((error) => {
        this.isConferenceModeLoading = false;
        // Revert the local change on error
        if (conferenceModeFlag) {
          conferenceModeFlag.version = conferenceMode ? 0 : 1;
        } else if (this.notable.featureFlags) {
          const index = this.notable.featureFlags.findIndex(flag => flag.featureFlag === 'conferenceMode');
          if (index > -1) {
            this.notable.featureFlags.splice(index, 1);
          }
        }
        // Show error message
        this.toast.show('Failed to update conference mode');
        console.error('Error updating conference mode:', error);
        this.error = error;
      });
  }

  // Check if quick purchase is enabled from feature flags
  isQuickPurchaseEnabled(): boolean {
    const quickPurchaseFlag = this.notable?.featureFlags?.find(
      flag => flag.featureFlag === 'quickPurchase'
    );
    return quickPurchaseFlag?.version === 1;
  }

  toggleQuickPurchase(): void {
    const currentMode = this.isQuickPurchaseEnabled();
    const newMode = !currentMode;
    const action = newMode ? 'enable' : 'disable';
    
    // Show confirmation dialog
    this.confirmService.confirm({
      title: `${action.charAt(0).toUpperCase() + action.slice(1)} Quick Purchase`,
      message: `Are you sure you want to ${action} quick purchase mode? This will ${newMode ? 'enable' : 'disable'} the "Buy now" button on the consumer site instead of "Reserve your graph".`,
      actionMessage: action.charAt(0).toUpperCase() + action.slice(1),
      onSuccess: () => {
        this.updateQuickPurchase(newMode);
      }
    });
  }

  updateQuickPurchase(quickPurchase: boolean): void {
    this.isQuickPurchaseLoading = true;
    
    // Update the feature flag locally
    const newVersion = quickPurchase ? 1 : 0;
    const quickPurchaseFlag = this.notable.featureFlags?.find(
      flag => flag.featureFlag === 'quickPurchase'
    );
    
    if (quickPurchaseFlag) {
      quickPurchaseFlag.version = newVersion;
    } else {
      // If flag doesn't exist, create it
      if (!this.notable.featureFlags) {
        this.notable.featureFlags = [];
      }
      this.notable.featureFlags.push({
        featureFlag: 'quickPurchase',
        version: newVersion
      });
    }
    
    this.notableService.updateQuickPurchase(this.notable._id, quickPurchase)
      .then(() => {
        this.isQuickPurchaseLoading = false;
        // Show success message
        this.toast.show(
          `Quick purchase mode ${quickPurchase ? 'enabled' : 'disabled'} successfully`
        );
      })
      .catch((error) => {
        this.isQuickPurchaseLoading = false;
        // Revert the local change on error
        if (quickPurchaseFlag) {
          quickPurchaseFlag.version = quickPurchase ? 0 : 1;
        } else if (this.notable.featureFlags) {
          const index = this.notable.featureFlags.findIndex(flag => flag.featureFlag === 'quickPurchase');
          if (index > -1) {
            this.notable.featureFlags.splice(index, 1);
          }
        }
        // Show error message
        this.toast.show('Failed to update quick purchase mode');
        console.error('Error updating quick purchase mode:', error);
        this.error = error;
      });
  }
}
