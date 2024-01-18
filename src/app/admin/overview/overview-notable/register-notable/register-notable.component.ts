import { Component, Inject, Input, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Notable, NotableProfession, NotableStatus } from 'src/app/shared/models/notable';
import { StringUtils } from 'src/app/shared/utils/string.utils';
import { AcceptedMimeTypes, FileDetails } from 'src/app/shared/components/upload/upload.component';
import {
  BackgroundUploadDialogComponent,
  BackgroundUploadDialogData,
} from '../../../../shared/components/background-upload-dialog/background-upload-dialog.component';
import { take } from 'rxjs';
import { CreateAssetsDto } from '../../../../shared/models/asset';
import { TableUtils } from 'src/app/shared/utils/table.utils';
import { formatNumber, ParsedNumber, parseNumber } from 'libphonenumber-js';
import { NotableService } from 'src/app/shared/services/notable.service';
import { UploadScope } from 'src/app/shared/models/upload';
import { UploadService } from 'src/app/shared/services/upload.service';
import { HttpErrorResponse } from '@angular/common/http';
import { ErrorUtils } from 'src/app/shared/utils/error.utils';
import { AssetsService } from 'src/app/shared/services/assets.service';
import { ImageVideoOverlayService } from 'src/app/shared/services/overlay-video.service';
import { Constants } from 'src/app/shared/utils/constants';
import { NgModel } from '@angular/forms';
import { ToastService } from 'src/app/shared/services/toast.service';
import {
  AddOrEditNotableProfileDialog
} from 'src/app/admin/overview/overview-notable/overview-user-profile-notable/notable-details/notable-details.component';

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
  emailInstructions: string;
  notableProfession = Object.values(NotableProfession).map((item) => ({
    label: StringUtils.capitalizeFirstLetter(item),
    value: item,
  }));
  showImageTooltip = false;
  profilePictureFile: FileDetails;
  notableBioTextLength = 500;
  acceptedMimeTypes = AcceptedMimeTypes;
  hasChangedAssets = {
    hasChangedProfilePicture: false,
    hasChangedIntroVideo: false,
  };
  backgroundObjectToUpload: any;
  registerSteps = [
    { title: 'General information', subtitle: 'Who are you?' },
    { title: 'Profile photo', subtitle: 'Upload picture' },
    { title: 'Add bio', subtitle: 'Tell us about yourself' },
    { title: 'Background', subtitle: 'Upload Graph Video' },
    { title: 'Graph price', subtitle: 'How much per graph?' },
  ];
  createdNotableId: string;
  error: any;
  @ViewChild('userForm') userForm: HTMLFormElement;
  @ViewChild('emailInput') emailInput: NgModel;
  @ViewChild('phoneInput') phoneInput: NgModel;
  @ViewChild('handleInput') handleInput: NgModel;
  @ViewChild('bioInput') bioInput: NgModel;
  @ViewChild('emailInstructionsInput') emailInstructionsInput: NgModel;
  currentStep = 0;
  toggleMaxRequestsInput = false;
  entityTooLargeMessage =
    'Your upload exceeds the maximum allowed size. Maximum allowed size for profile picture is 1 MB compressed and 300 MB for each video file.';

  constructor(public dialogRef: MatDialogRef<RegisterNotableComponent>,
              public dialog: MatDialog,
              private notableService: NotableService,
              private uploadService: UploadService,
              private assetsService: AssetsService,
              private overlayVideoService: ImageVideoOverlayService,
              private toastService: ToastService,
              @Inject(MAT_DIALOG_DATA) public editNotableData: AddOrEditNotableProfileDialog) {
    if (editNotableData && editNotableData.notable) {
      this.notable = editNotableData.notable;
      if(editNotableData.notable.fullName){
        const splitName = editNotableData.notable.fullName.split(' ');
        this.notable.firstName = splitName[0];
        this.notable.lastName = splitName[1];
      }
    }
  }

  closeRegisterNotable() {
    document.body.classList.remove('hide-scrollbar');
    this.dialogRef.close({created: this.createdNotableId !== undefined});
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
    if(!this.notable.email){
      delete this.notable.email;
    }
    if(!this.notable.phone){
      delete this.notable.phone;
    }
    if(!this.notable.graphWithVoiceOverPrice){
      delete this.notable.graphWithVoiceOverPrice;
    }

    if (!this.notable.graphPrice || !this.notable.brokerTakePercent || (this.toggleMaxRequestsInput && !this.notable.maxGraphRequestsCount)) {
      this.userForm.form.markAllAsTouched();
      return;
    }
    try {
      this.error = null;
      this.isLoading = true;
      const newNotable = await this.notableService.addOne({
        ...this.notable,
        brokerTakePercent: parseInt(this.notable.brokerTakePercent.toString()),
        noteTakePercent: parseInt((90 - this.notable.brokerTakePercent).toString()),
        graphPrice: parseInt(TableUtils.convertDollarsToCents(this.notable.graphPrice).toString()),
        ...(this.notable.graphWithVoiceOverPrice && {
          graphWithVoiceOverPrice: parseInt(
            TableUtils.convertDollarsToCents(this.notable.graphWithVoiceOverPrice).toString(),
          ),
        }),
        ...(this.notable.phone && {
          phone: formatNumber(parseNumber(this.notable.phone) as ParsedNumber, 'E.164'),
        }),
        maxGraphRequestsCount:
          this.notable.maxGraphRequestsCount == undefined
            ? null
            : parseInt(this.notable.maxGraphRequestsCount.toString()),
        status: NotableStatus.active,
        isHidden: true,
      });
      this.createdNotableId = newNotable._id;
      if (this.profilePictureFile) {
        await this.uploadProfilePictureFile(newNotable._id);
      }
      const videoBackground = await this.uploadService.uploadBackgroundVideoFilesFromObject(this.backgroundObjectToUpload);
      const createAsset: CreateAssetsDto = {
        assets: [videoBackground],
        notableId: newNotable._id,
      };
      // TODO: the output should be a single element, not an array
      await this.assetsService.addOne(createAsset);
      this.currentStep++;
    } catch (error) {
      const customError = error as HttpErrorResponse;
      if (
        customError?.error &&
        typeof customError.error === 'string' &&
        customError.error?.includes('EntityTooLarge')
      ) {
        this.error = this.entityTooLargeMessage;
      }
      this.toastService.showError(this.error);
      this.error = ErrorUtils.toString(error);
    } finally {
      this.isLoading = false;
    }
  }

  async uploadProfilePictureFile(notableId: string) {
    await this.uploadService.uploadFile({
      name: this.profilePictureFile.filename,
      scope: UploadScope.notableProfilePicture,
      file: this.profilePictureFile.file,
      owner: notableId,
      metadata: {
        filename: this.profilePictureFile.filename,
        height: this.profilePictureFile.height,
        width: this.profilePictureFile.width,
        size: this.profilePictureFile.size,
      },
    });
  }

  async nextStep() {
    if (this.currentStep === 0) {
      const handleExists = await this.notableService.checkHandleExists(this.notable.handle);
      if(!handleExists){
        this.error = null;
      }
      if (!this.notable.firstName || !this.notable.lastName || !this.notable.handle || !this.notable.profession
        || handleExists === true || (this.notable.email && this.emailInput.invalid) || (this.notable.phone && this.phoneInput.invalid)) {
        if (handleExists === true) {
          this.error = 'Handle already exists';
          this.handleInput.control.markAsDirty();
          this.toastService.showError(this.error);
        }
        this.userForm.form.markAllAsTouched();
        return;
      }
      if (this.notable.email) {
        this.emailInstructions = this.notable.email;
      }
    } else if (this.currentStep === 1) {
      if (this.profilePictureFile && this.profilePictureFile.file && this.profilePictureFile.file.size >= Constants.oneMBInBytes) {
        this.error = this.entityTooLargeMessage;
      }
      if (!this.profilePictureFile) {
        this.error = 'Please upload a profile picture';
      }
    } else if (this.currentStep === 2) {
      if (!this.notable.bio) {
        this.userForm.form.markAllAsTouched();
        return;
      }
    } else if (this.currentStep === 3) {
      if (!this.backgroundObjectToUpload) {
        this.error = 'Please upload a video background';
      }
    }
    if(this.error){
      this.toastService.showError(this.error);
      this.error = null;
      return;
    }
    this.currentStep++;
    this.error = null;
  }

  prevStep() {
    this.currentStep--;
    this.error = null;
  }

  async sendInstructions(e: MouseEvent) {
    e.preventDefault();
    if(!this.emailInstructions || this.emailInstructionsInput.invalid){
      this.toastService.showError('Please enter an email address');
      return;
    }
    if (this.createdNotableId) {
      try {
        await this.notableService.updateOne(this.createdNotableId, { email: this.emailInstructions });
      } catch (error) {
        this.toastService.showError('Could not create the notable. Please try again.');
      }
      this.toastService.showSuccess('The notable was successfully created!');
    }
    this.closeRegisterNotable();
  }

  uploadVideoBackground() {
    this.dialog.open(BackgroundUploadDialogComponent, {
      maxWidth: '95vw',
      maxHeight: '95vh',
      data: {
        mode: 'add',
        returnObjectWithoutUploading: true,
      } as BackgroundUploadDialogData,
      autoFocus: false,
    }).afterClosed().pipe(take(1)).subscribe(async (res) => {
      if (res) {
        this.backgroundObjectToUpload = res;
      }
    });
  }

  onToggleMaxRequestsUntilUnavailable() {
    this.toggleMaxRequestsInput = !this.toggleMaxRequestsInput;
    if (!this.toggleMaxRequestsInput) {
      this.notable.maxGraphRequestsCount = null;
    }
  }

  removeVideo() {
    this.backgroundObjectToUpload = null;
  }

  protected readonly Math = Math;


  playVideo(e: MouseEvent) {
    e.stopPropagation();
    this.overlayVideoService.openOverlay(this.backgroundObjectToUpload.thumbnailBlob, 'video');
  }

  goBackToStep(step: number) {
    if (step < this.currentStep && this.currentStep < 5) {
      this.currentStep = step;
    }
  }
}
