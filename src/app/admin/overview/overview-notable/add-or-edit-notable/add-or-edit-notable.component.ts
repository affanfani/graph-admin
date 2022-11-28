import { Component, Inject, Input, ViewEncapsulation } from '@angular/core';
import { FormControl } from '@angular/forms';
import { COMMA, ENTER } from '@angular/cdk/keycodes';
import { MatChipInputEvent } from '@angular/material/chips';
import { formatNumber, parseNumber, ParsedNumber } from 'libphonenumber-js';

import { AcceptedMimeTypes, FileDetails } from 'src/app/shared/components/upload/upload.component';
import {
  Notable,
  NotableAsset,
  NotableAvailableForSigningStatus,
  NotableProfession,
  NotableStatus,
} from 'src/app/shared/models/notable';
import { NotableService } from 'src/app/shared/services/notable.service';
import { ToastService } from 'src/app/shared/services/toast.service';
import { StringUtils } from 'src/app/shared/utils/string.utils';
import { CustomValidators } from 'src/app/shared/utils/custom-validators';
import { UploadService } from 'src/app/shared/services/upload.service';
import { UploadScope } from 'src/app/shared/models/upload';
import { TableUtils } from 'src/app/shared/utils/table.utils';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { SuccessScreenComponent } from 'src/app/core/success-screen/success-screen.component';
import { AssetType, CreateAssets } from 'src/app/shared/models/asset';
import { AssetsService } from 'src/app/shared/services/assets.service';
import { FileService } from 'src/app/shared/services/file.service';
import { AddOrEditNotableProfileDialog } from '../overview-user-profile-notable/notable-details/notable-details.component';
import { HttpErrorResponse } from '@angular/common/http';
import { ErrorUtils } from 'src/app/shared/utils/error.utils';

export interface CreateUserProfileDialog {
  notableId?: string;
  hasCreatedAdminAccount?: boolean;
}

@Component({
  selector: 'app-add-or-edit-notable',
  templateUrl: './add-or-edit-notable.component.html',
  styleUrls: ['./add-or-edit-notable.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class AddOrEditNotableComponent {
  error: any;
  notableStatuses = Object.values(NotableStatus).map((item) => ({ label: item, value: item }));
  notableProfession = Object.values(NotableProfession).map((item) => ({
    label: StringUtils.capitalizeFirstLetter(item),
    value: item,
  }));
  notableAvailableForSigning = Object.values(NotableAvailableForSigningStatus).map((item) => ({
    label: StringUtils.capitalizeFirstLetter(item),
    value: item,
  }));
  acceptedMimeTypes = AcceptedMimeTypes;
  assetType = AssetType;
  mode: 'add' | 'edit' = 'edit';
  emails: string[] = [];
  emailCtrl = new FormControl('');
  separatorKeysCodes: number[] = [ENTER, COMMA];
  invalidEmailsIndexes: number[] = [];
  isEmailFieldTouched = false;
  profilePictureFile: FileDetails;
  introVideoFile: FileDetails;
  // backgroundVideosFiles: FileDetails[] = [];
  hasChangedAssets = {
    hasChangedProfilePicture: false,
    hasChangedIntroVideo: false,
  };
  notableBioTextLength = 500;

  @Input() isLoading = false;

  @Input() user: Partial<Notable> = {
    firstName: '',
    lastName: '',
    profession: undefined,
    phone: undefined,
    email: undefined,
    bio: '',
    graphPrice: undefined,
    graphWithVoiceOverPrice: undefined,
    brokerTake: undefined,
  };

  constructor(
    private notableService: NotableService,
    private assetsService: AssetsService,
    private fileService: FileService,
    private toast: ToastService,
    private uploadService: UploadService,
    public dialogRef: MatDialogRef<AddOrEditNotableComponent>,
    public dialog: MatDialog,
    @Inject(MAT_DIALOG_DATA) public editNotableData: AddOrEditNotableProfileDialog
  ) {
    if (this.editNotableData.mode === 'add') {
      this.mode = 'add';
      return;
    }

    this.mode = 'edit';
    this.user = { ...this.editNotableData.notable };
    if (this.user?.profilePictureUrl) {
      this.profilePictureFile = {
        dataUrl: this.user.profilePictureUrl,
      };
    }
    if (this.user?.introVideoUrl) {
      this.introVideoFile = {
        dataUrl: this.user.introVideoUrl,
      };
    }
    this.emails = [this.user?.email || this.user.emails[0]];
    this.user.graphPrice = TableUtils.convertCentsToDollars(this.user.graphPrice);
    this.user.graphWithVoiceOverPrice = TableUtils.convertCentsToDollars(this.user.graphWithVoiceOverPrice);
  }

  async onSubmit() {
    try {
      this.error = null;
      this.isLoading = true;

      switch (this.mode) {
        case 'edit':
          let editedUser: Partial<Notable> = {};
          const editedUserId = this.user._id;
          if (this.user.firstName !== this.editNotableData.notable.firstName) {
            editedUser.firstName = this.user.firstName;
          }
          if (this.user.lastName !== this.editNotableData.notable.lastName) {
            editedUser.lastName = this.user.lastName;
          }
          if (this.user.profession !== this.editNotableData.notable.profession) {
            editedUser.profession = this.user.profession;
          }
          if (this.user.bio !== this.editNotableData.notable.bio) {
            editedUser.bio = this.user.bio;
          }
          if (this.user.graphPrice !== TableUtils.convertCentsToDollars(this.editNotableData.notable.graphPrice)) {
            editedUser.graphPrice = TableUtils.convertDollarsToCents(this.user.graphPrice);
          }
          if (
            this.user.graphWithVoiceOverPrice !==
            TableUtils.convertCentsToDollars(this.editNotableData.notable.graphWithVoiceOverPrice)
          ) {
            editedUser.graphWithVoiceOverPrice = TableUtils.convertDollarsToCents(this.user.graphWithVoiceOverPrice);
          }
          if (this.user.brokerTake !== this.editNotableData.notable.brokerTake) {
            editedUser.brokerTake = parseInt(this.user.brokerTake.toString());
          }
          if (this.user.maxGraphRequestsCount !== this.editNotableData.notable.maxGraphRequestsCount) {
            editedUser.maxGraphRequestsCount = parseInt(this.user.maxGraphRequestsCount.toString());
          }
          if (this.user.availableForSigning !== this.editNotableData.notable.availableForSigning) {
            editedUser.availableForSigning = this.user.availableForSigning;
          }
          if (this.hasChangedAssets.hasChangedProfilePicture) {
            if (this.profilePictureFile) {
              await this.uploadProfilePictureFile(editedUserId);
            } else {
              editedUser.profilePictureKey = null;
              editedUser.profilePicturePlaceholderBlurhash = null;
            }
          }
          if (this.hasChangedAssets.hasChangedIntroVideo) {
            if (this.introVideoFile) {
              await this.uploadIntroVideoFile(editedUserId);
              await this.uploadIntroVideoThumbnailFile(editedUserId);
            } else {
              editedUser.introVideoKey = null;
            }
          }
          await this.notableService.updateOne(editedUserId, editedUser);
          await this.toast.show('Notable updated');
          this.closeAddOrEditNotable(true);
          break;
        case 'add':
          const newNotable = await this.notableService.addOne({
            ...this.user,
            brokerTake: parseInt(this.user.brokerTake.toString()),
            graphPrice: parseInt(TableUtils.convertDollarsToCents(this.user.graphPrice).toString()),
            graphWithVoiceOverPrice: parseInt(
              TableUtils.convertDollarsToCents(this.user.graphWithVoiceOverPrice).toString()
            ),
            ...(this.user.phone && {
              phone: formatNumber(parseNumber(this.user.phone, 'US') as ParsedNumber, 'E.164'),
            }),
          });
          const newNotableId = newNotable._id;

          if (this.profilePictureFile) {
            await this.uploadProfilePictureFile(newNotableId);
          }
          if (this.introVideoFile) {
            await this.uploadIntroVideoFile(newNotableId);
          }

          // if (this.backgroundVideosFiles) {
          //   const assetsKeys: NotableAsset[] = [];
          //   const scope = UploadScope.notableBackgroundVideo;
          //   await Promise.all(
          //     this.backgroundVideosFiles.map(async (item) => {
          //       const uploadVideoFile = await this.uploadService.uploadFile({
          //         name: item.filename,
          //         scope,
          //         file: item.file,
          //         metadata: {
          //           filename: item.filename,
          //           size: item.size,
          //           duration: item.duration,
          //         },
          //       });
          //       const thumbnailBlob = (await this.fileService.getVideoThumbnail(item.file)) as Blob;
          //       const thumbnailFile = new File([thumbnailBlob], `thumbnail for ${item.filename}`, {
          //         type: 'image/jpeg',
          //       });
          //       const uploadThumbnailFile = await this.uploadService.uploadFile({
          //         name: thumbnailFile.name,
          //         scope: UploadScope.videoThumbnail,
          //         file: thumbnailFile,
          //         metadata: {
          //           filename: thumbnailFile.name,
          //           size: thumbnailFile.size,
          //         },
          //       });
          //       assetsKeys.push({
          //         key: uploadVideoFile.key,
          //         name: uploadVideoFile.upload.metadata.filename,
          //         type: this.assetType.video,
          //         thumbnailKey: uploadThumbnailFile.key,
          //       });
          //     })
          //   );
          //   const createAssets: CreateAssets = {
          //     assetsKeys,
          //     notableId: newNotableId,
          //   };
          //   await this.assetsService.addOne(createAssets);
          // }

          this.dialog.open(SuccessScreenComponent, {
            width: '100vw',
            height: '100vh',
            maxWidth: '100vw',
            data: {
              notableId: newNotableId,
            },
          });
          this.closeAddOrEditNotable(true);
          break;
        default:
          break;
      }
    } catch (error) {
      const customError = error as HttpErrorResponse;
      if (
        customError?.error &&
        typeof customError.error === 'string' &&
        customError.error?.includes('EntityTooLarge')
      ) {
        this.error =
          'Your upload exceeds the maximum allowed size. Maximum allowed size for profile picture is 1 MB compressed and 300 MB for each video file.';
        return;
      }
      this.error = ErrorUtils.toString(error);
    } finally {
      this.isLoading = false;
    }
  }

  addEmail(event: MatChipInputEvent): void {
    // Clear the input value
    event.chipInput!.clear();
    this.emailCtrl.setValue(null);
    this.onBlurEmail(event);
  }

  removeEmail(email: string): void {
    const index = this.emails.indexOf(email);

    if (index >= 0) {
      this.emails.splice(index, 1);
    }

    if (this.emails.length === 0) {
      this.emailCtrl.enable({ onlySelf: true });
    }

    this.onBlurEmail();
  }

  closeAddOrEditNotable(hasMadeChanges: boolean) {
    document.body.classList.remove('hide-scrollbar');
    this.dialogRef.close(hasMadeChanges);
  }

  onBlurEmail(event?) {
    this.isEmailFieldTouched = true;
    if (event && event?.value && this.emails.length === 0) {
      this.emails.push(event.value);
      this.emailCtrl.disable({ onlySelf: true });
    }

    // no emails
    if (this.emails.length === 0) {
      return;
    }

    const invalidEmailsIdx: number[] = [];
    this.emails.map((email, index) => {
      if (!CustomValidators.isEmailValid(email)) {
        invalidEmailsIdx.push(index);
      }
    });

    this.user.email = this.emails[0];
    this.invalidEmailsIndexes = [...invalidEmailsIdx];
  }

  isOneInvalidEmail() {
    if (this.invalidEmailsIndexes.length > 0 && this.isEmailFieldTouched) {
      return true;
    }
    return false;
  }

  // onUploadBackgroundVideos(event) {
  //   if (!event.length) return;
  //   event.map((item) => {
  //     this.backgroundVideosFiles.push(item);
  //   });
  // }

  // onRemoveBackgroundVideos(event, index: number) {
  //   this.backgroundVideosFiles.splice(index, 1);
  // }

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

  handleChangeIntroVideo(event) {
    this.hasChangedAssets.hasChangedIntroVideo = true;
    if (event && event.file != null) {
      this.introVideoFile = event;
      return;
    }
    if (event && event.hasOwnProperty('filename') && event.filename == undefined) {
      this.introVideoFile = null;
    }
  }

  async uploadIntroVideoFile(notableId: string) {
    await this.uploadService.uploadFile({
      name: this.introVideoFile.filename,
      scope: UploadScope.notableIntroVideo,
      file: this.introVideoFile.file,
      owner: notableId,
      metadata: {
        filename: this.introVideoFile.filename,
        height: this.introVideoFile.height,
        width: this.introVideoFile.width,
        size: this.introVideoFile.size,
        duration: this.introVideoFile.duration,
      },
    });
  }

  async uploadIntroVideoThumbnailFile(notableId: string) {
    const thumbnailBlob = (await this.fileService.getVideoThumbnail(this.introVideoFile.file)) as Blob;
    const thumbnailFile = new File([thumbnailBlob], `thumbnail for ${this.introVideoFile.filename}`, {
      type: 'image/jpeg',
    });
    await this.uploadService.uploadFile({
      name: thumbnailFile.name,
      scope: UploadScope.notableIntroVideoThumbnail,
      file: thumbnailFile,
      owner: notableId,
      metadata: {
        filename: thumbnailFile.name,
        size: thumbnailFile.size,
      },
    });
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
}
