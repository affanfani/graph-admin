import { Component, Input } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Notable, NotableProfession } from 'src/app/shared/models/notable';
import { StringUtils } from 'src/app/shared/utils/string.utils';
import { AcceptedMimeTypes, FileDetails } from 'src/app/shared/components/upload/upload.component';
import {
  BackgroundUploadDialogComponent,
  BackgroundUploadDialogData,
} from '../../../../shared/components/background-upload-dialog/background-upload-dialog.component';
import { take } from 'rxjs';
import { Asset } from '../../../../shared/models/asset';

@Component({
  selector: 'app-register-notable',
  templateUrl: './register-notable.component.html',
  styleUrls: ['./register-notable.component.scss'],
})
export class RegisterNotableComponent {
  @Input() isLoading = false;
  @Input() notable: Partial<Notable> = {
    firstName: '',
    lastName: '',
    handle: '',
    protectedUsername: '',
    protectedPassword: '',
    isPasswordProtected: false,
    profession: undefined,
    phone: undefined,
    email: undefined,
    bio: '',
    graphPrice: undefined,
    graphWithVoiceOverPrice: undefined,
    brokerTakePercent: undefined,
    noteTakePercent: undefined,
  };
  notableProfession = Object.values(NotableProfession).map((item) => ({
    label: StringUtils.capitalizeFirstLetter(item),
    value: item,
  }));
  profilePictureFile: FileDetails;
  notableBioTextLength = 500;
  acceptedMimeTypes = AcceptedMimeTypes;
  hasChangedAssets = {
    hasChangedProfilePicture: false,
    hasChangedIntroVideo: false,
  };
  videoBackground: Asset;
  registerSteps = [
    { title: 'General information', subtitle: 'Who are you?' },
    { title: 'Profile photo', subtitle: 'Upload picture' },
    { title: 'Add bio', subtitle: 'Tell us about yourself' },
    { title: 'Background', subtitle: 'Upload Graph Video' },
    { title: 'Graph price', subtitle: 'How much per graph?' },
  ]
  currentStep = 0;
  toggleMaxRequestsInput = false;
  constructor(public dialogRef: MatDialogRef<RegisterNotableComponent>,
              public dialog: MatDialog,) {}

  closeAddOrEditNotable(hasMadeChanges: boolean) {
    document.body.classList.remove('hide-scrollbar');
    this.dialogRef.close(hasMadeChanges);
  }

  handleChangeProfilePicture(event) {
    this.hasChangedAssets.hasChangedProfilePicture = true;
    if (event && event.file != null) {
      this.profilePictureFile = event;
      return;
    }
    if (event && event.hasOwnProperty('filename') && event.filename == undefined) {
      this.profilePictureFile = null;
    }
  }

  async onSubmit() {
  }

  nextStep() {
    this.currentStep++;
  }
  prevStep() {
    this.currentStep--;
  }

  uploadVideoBackground() {
    this.dialog.open(BackgroundUploadDialogComponent, {
      maxWidth: '95vw',
      maxHeight: '95vh',
      data: {
        mode: 'add',
        uploadWithoutNotable: true,
      } as BackgroundUploadDialogData,
      autoFocus: false,
    }).afterClosed().pipe(take(1)).subscribe(async (res) => {
      if (res) {
        this.videoBackground = res;
      }
    });
  }
  onToggleMaxRequestsUntilUnavailable() {
    this.toggleMaxRequestsInput = !this.toggleMaxRequestsInput;
    if (!this.toggleMaxRequestsInput) {
      this.notable.maxGraphRequestsCount = null;
    }
  }
}
