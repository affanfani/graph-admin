import { Component, Inject, Input, ViewEncapsulation } from '@angular/core';
import { FormControl } from '@angular/forms';
import { COMMA, ENTER } from '@angular/cdk/keycodes';
import { MatChipInputEvent } from '@angular/material/chips';
import { format } from 'libphonenumber-js';

import { AcceptedMimeTypes, FileDetails } from 'src/app/shared/components/upload/upload.component';
import { Notable, NotableAsset, NotableProfession, NotableStatus } from 'src/app/shared/models/notable';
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

export interface CreateNotableProfileDialog {
  notableId: string;
}

@Component({
  selector: 'app-overview-user-notable',
  templateUrl: './overview-user-notable.component.html',
  styleUrls: ['./overview-user-notable.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class OverviewUserNotableComponent {
  error: any;
  notableStatuses = Object.values(NotableStatus).map((item) => ({ label: item, value: item }));
  notableProfession = Object.values(NotableProfession).map((item) => ({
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
  graphVideoFile: FileDetails;
  backgroundVideosFiles: FileDetails[] = [];
  hasChangedAssets = {
    hasChangedProfilePicture: false,
    hasChangedGraphVideo: false,
  };

  @Input() isLoading = false;

  @Input() user: Partial<Notable> = {
    firstName: '',
    lastName: '',
    profession: undefined,
    phone: '',
    email: '',
    bio: '',
    graphPrice: undefined,
    brokerTake: undefined,
    graphVideoName: '',
  };

  constructor(
    private notableService: NotableService,
    private assetsService: AssetsService,
    private fileService: FileService,
    private toast: ToastService,
    private uploadService: UploadService,
    public dialogRef: MatDialogRef<OverviewUserNotableComponent>,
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
    if (this.user?.graphVideos && this.user.graphVideos[0]?.key) {
      this.graphVideoFile = {
        dataUrl: this.user.graphVideos[0].key,
      };
    }
    this.emails = [this.user?.email || this.user.emails[0]];
    this.user.graphPrice = TableUtils.convertCentsToDollars(this.user.graphPrice);
  }

  async onSubmit() {
    try {
      this.error = null;
      this.isLoading = true;

      switch (this.mode) {
        case 'edit':
          // see if profilePicture changed
          if (this.hasChangedAssets.hasChangedProfilePicture) {
            if (this.profilePictureFile) {
              const uploadNewProfilePicture = await this.uploadService.uploadFile({
                name: this.profilePictureFile.filename,
                scope: UploadScope.notableProfilePicture,
                file: this.profilePictureFile.file,
                metadata: {
                  filename: this.profilePictureFile.filename,
                  height: this.profilePictureFile.height,
                  width: this.profilePictureFile.width,
                  size: this.profilePictureFile.size,
                },
              });
              this.user.profilePictureKey = uploadNewProfilePicture.key;
            } else {
              this.user.profilePictureKey = '';
            }
          }
          if (this.hasChangedAssets.hasChangedGraphVideo) {
            if (this.graphVideoFile) {
              const uploadNewGraphVideo = await this.uploadService.uploadFile({
                name: this.graphVideoFile.filename,
                scope: UploadScope.graphVideo,
                file: this.graphVideoFile.file,
                metadata: {
                  filename: this.graphVideoFile.filename,
                  height: this.graphVideoFile.height,
                  width: this.graphVideoFile.width,
                  size: this.graphVideoFile.size,
                  duration: this.graphVideoFile.duration,
                },
              });
              this.user.graphVideoKey = uploadNewGraphVideo.key;
              this.user.graphVideoName = uploadNewGraphVideo.upload.metadata.filename;
            } else {
              this.user.graphVideoKey = '';
            }
          }
          await this.notableService.updateOne(this.user._id, {
            ...this.user,
            ...(this.user.graphPrice && { graphPrice: TableUtils.convertDollarsToCents(this.user.graphPrice) }),
          });
          await this.toast.show('Notable updated');
          this.closeAddOrEditNotable();
          break;
        case 'add':
          if (this.profilePictureFile) {
            const uploadProfilePicture = await this.uploadService.uploadFile({
              name: this.profilePictureFile.filename,
              scope: UploadScope.notableProfilePicture,
              file: this.profilePictureFile.file,
              metadata: {
                filename: this.profilePictureFile.filename,
                height: this.profilePictureFile.height,
                width: this.profilePictureFile.width,
                size: this.profilePictureFile.size,
              },
            });
            this.user.profilePictureKey = uploadProfilePicture.key;
          }

          if (this.graphVideoFile) {
            const uploadGraphVideo = await this.uploadService.uploadFile({
              name: this.graphVideoFile.filename,
              scope: UploadScope.graphVideo,
              file: this.graphVideoFile.file,
              metadata: {
                filename: this.graphVideoFile.filename,
                height: this.graphVideoFile.height,
                width: this.graphVideoFile.width,
                size: this.graphVideoFile.size,
                duration: this.graphVideoFile.duration,
              },
            });
            this.user.graphVideoKey = uploadGraphVideo.key;
            this.user.graphVideoName = uploadGraphVideo.upload.metadata.filename;
          }

          this.user.brokerTake = parseInt(this.user.brokerTake.toString());
          this.user.graphPrice = parseInt(TableUtils.convertDollarsToCents(this.user.graphPrice).toString());
          this.user.phone = format(this.user.phone, 'E.164');
          const newNotable = await this.notableService.addOne(this.user);

          if (this.backgroundVideosFiles) {
            const assetsKeys: NotableAsset[] = [];
            const scope = UploadScope.notableBackgroundVideo;
            await Promise.all(
              this.backgroundVideosFiles.map(async (item) => {
                const uploadVideoFile = await this.uploadService.uploadFile({
                  name: item.filename,
                  scope,
                  file: item.file,
                  metadata: {
                    filename: item.filename,
                    size: item.size,
                    duration: item.duration,
                  },
                });
                const thumbnailBlob = (await this.fileService.getVideoThumbnail(item.file)) as Blob;
                const thumbnailFile = new File([thumbnailBlob], `thumbnail for ${item.filename}`, {
                  type: 'image/jpeg',
                });
                const uploadThumbnailFile = await this.uploadService.uploadFile({
                  name: thumbnailFile.name,
                  scope: UploadScope.videoThumbnail,
                  file: thumbnailFile,
                  metadata: {
                    filename: thumbnailFile.name,
                    size: thumbnailFile.size,
                  },
                });
                assetsKeys.push({
                  key: uploadVideoFile.key,
                  name: uploadVideoFile.upload.metadata.filename,
                  type: this.assetType.video,
                  thumbnailKey: uploadThumbnailFile.key,
                });
              })
            );
            const createAssets: CreateAssets = {
              assetsKeys,
              notableId: newNotable._id,
            };
            await this.assetsService.addOne(createAssets);
          }

          this.dialog.open(SuccessScreenComponent, {
            width: '100vw',
            height: '100vh',
            maxWidth: '100vw',
            data: {
              notableId: newNotable._id,
            },
          });
          this.closeAddOrEditNotable();
          break;
        default:
          break;
      }
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }

  addEmail(event: MatChipInputEvent): void {
    const value = (event.value || '').trim();

    // Add email
    if (value && this.emails.length < 1) {
      this.emails.push(value);
    }

    this.emailCtrl.disable({ onlySelf: true });

    // Clear the input value
    event.chipInput!.clear();

    this.emailCtrl.setValue(null);
    this.onBlurEmail();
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

  closeAddOrEditNotable() {
    document.body.classList.remove('hide-scrollbar');
    this.dialogRef.close();
  }

  onBlurEmail() {
    this.isEmailFieldTouched = true;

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
    if ((this.emails.length === 0 || this.invalidEmailsIndexes.length > 0) && this.isEmailFieldTouched) {
      return true;
    }
    return false;
  }

  onUploadBackgroundVideos(event) {
    if (!event.length) return;
    event.map((item) => {
      this.backgroundVideosFiles.push(item);
    });
  }

  onRemoveBackgroundVideos(event, index: number) {
    this.backgroundVideosFiles.splice(index, 1);
  }

  handleChangeProfilePicture(event) {
    this.hasChangedAssets.hasChangedProfilePicture = true;
    if (event && event.file) {
      this.profilePictureFile = event;
      return;
    }
    if (this.mode === 'edit') {
      this.profilePictureFile = null;
      return;
    }
  }

  handleChangeIntroVideo(event) {
    this.hasChangedAssets.hasChangedGraphVideo = true;
    if (event && event.file) {
      this.graphVideoFile = event;
      return;
    }
    if (this.mode === 'edit') {
      this.graphVideoFile = null;
      return;
    }
  }
}
