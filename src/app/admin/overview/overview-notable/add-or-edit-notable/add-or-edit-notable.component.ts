import { Component, Inject, Input, ViewEncapsulation } from '@angular/core';
import { COMMA, ENTER } from '@angular/cdk/keycodes';
import { formatNumber, parseNumber, ParsedNumber } from 'libphonenumber-js';

import { AcceptedMimeTypes, FileDetails } from 'src/app/shared/components/upload/upload.component';
import {
  ApplicantSceneAsset,
  Notable,
  NotableAvailableForSigningStatus,
  NotableProfession,
  NotableStatus,
  NotableSceneAsset
} from 'src/app/shared/models/notable';
import { NotableService } from 'src/app/shared/services/notable.service';
import { ToastService } from 'src/app/shared/services/toast.service';
import { StringUtils } from 'src/app/shared/utils/string.utils';
import { UploadService } from 'src/app/shared/services/upload.service';
import { UploadScope } from 'src/app/shared/models/upload';
import { TableUtils } from 'src/app/shared/utils/table.utils';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { SuccessScreenComponent } from 'src/app/core/success-screen/success-screen.component';
import { AssetType } from 'src/app/shared/models/asset';
import { AssetsService } from 'src/app/shared/services/assets.service';
import { FileService } from 'src/app/shared/services/file.service';
import { AddOrEditNotableProfileDialog } from '../overview-user-profile-notable/notable-details/notable-details.component';
import { HttpErrorResponse } from '@angular/common/http';
import { ErrorUtils } from 'src/app/shared/utils/error.utils';
import { AuthService } from '../../../../shared/services/auth.service';
import { AdminType } from '../../../../shared/models/admin';
import { ConfirmationService } from 'src/app/shared/services/confirmation.service';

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
  @Input() isLoading = false;
  @Input() notable: Partial<Notable> = {
    firstName: '',
    lastName: '',
    handle: '',
    protectedUsername: '',
    protectedPassword: '',
    isPasswordProtected: false,
    profession: '',
    preferredUrlHandle:'',
    phone: undefined,
    email: undefined,
    bio: '',
    graphPrice: undefined,
    graphWithVoiceOverPrice: undefined,
    brokerTakePercent: undefined,
    noteTakePercent: undefined,
  };

  error: any;
  hidePassword: boolean = true;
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
  mode: 'add' | 'edit' | 'add-application' = 'edit';
  separatorKeysCodes: number[] = [ENTER, COMMA];
  isEmailFieldTouched = false;
  profilePictureFile: FileDetails;
  applicantAssets:(ApplicantSceneAsset | NotableSceneAsset)[];
  introVideoFile: FileDetails;
  // backgroundVideosFiles: FileDetails[] = [];
  hasChangedAssets = {
    hasChangedProfilePicture: false,
    hasChangedIntroVideo: false,
  };
  entityTooLargeMessage =
    'Your upload exceeds the maximum allowed size. Maximum allowed size for profile picture is 1 MB compressed and 300 MB for each video file.';
  notableBioTextLength = 1500;
  toggleMaxRequestsInput = false;

  AdminType = AdminType;

  constructor(
    private notableService: NotableService,
    private assetsService: AssetsService,
    private fileService: FileService,
    private toast: ToastService,
    private uploadService: UploadService,
    public dialogRef: MatDialogRef<AddOrEditNotableComponent>,
    public dialog: MatDialog,
    public auth: AuthService,
    @Inject(MAT_DIALOG_DATA) public editNotableData: AddOrEditNotableProfileDialog,
    private confirmationService: ConfirmationService
  ) {

    
    if (this.editNotableData.mode === 'add') {
      this.mode = 'add';

      return;
    }

    if (this.editNotableData.mode === 'add-application') {
      this.mode = 'add-application';
      console.log("mode?",this.mode)
      console.log("this is edit notable data in add-application mode",this.editNotableData)
      this.notable = {
        fullName: this.editNotableData.applicant.fullName,
        firstName: this.editNotableData.applicant.fullName.split(' ')[0],
        lastName: this.editNotableData.applicant.fullName.split(' ').slice(1).join(' '),
        phone: this.editNotableData.applicant.phone,
        email: this.editNotableData.applicant.email,
        bio: this.editNotableData.applicant.bio,
        profession: this.editNotableData.applicant.profession,
        preferredUrlHandle:this.editNotableData.applicant.preferredUrlHandle,
        applicantProfilePictureUrl:this.editNotableData.applicant.applicantProfilePictureUrl,
        applicantAssets:this.editNotableData.applicant.applicantAssets,
        profilePictureKey:this.editNotableData.applicant.applicantProfilePictureKey,
        handle:this.editNotableData.applicant.preferredUrlHandle,
        notableSceneAssets:this.editNotableData.applicant?.applicantAssets?.map(asset => ({
            notableSceneAssetKey: asset.applicantSceneAssetKey,
            notableSceneAssetUrl: asset.applicantSceneAssetUrl,
            mimetype:asset.mimetype,
          })) || [],
      };
      this.profilePictureFile=null;
      if (this.notable.applicantProfilePictureUrl) {
        this.profilePictureFile = {
          dataUrl: this.notable.applicantProfilePictureUrl
        };
      }
      
      this.applicantAssets = this.notable?.applicantAssets || [];


      console.log("ApplicationAssets",this.applicantAssets)
      console.log("notable",this.notable)
      console.log("applicant profile picture",this?.profilePictureFile)
      this.toggleMaxRequestsInput = this.notable.maxGraphRequestsCount != null;
      return;
    }

    this.mode = 'edit';
    console.log("mode?",this.mode)
    console.log("this is edit notable data in edit mode",this.editNotableData)
    this.notable = { ...this.editNotableData.notable };
    this.applicantAssets=this.editNotableData.notable.notableSceneAssets;
    if (this.notable?.profilePictureUrl) {
      this.profilePictureFile = {
        dataUrl: this.notable.profilePictureUrl,
      };
    }
    if (this.notable?.introVideoUrl) {
      this.introVideoFile = {
        dataUrl: this.notable.introVideoUrl,
      };
    }
    this.notable.graphPrice = TableUtils.convertCentsToDollars(this.notable.graphPrice);
    this.notable.graphWithVoiceOverPrice = TableUtils.convertCentsToDollars(this.notable.graphWithVoiceOverPrice);
    this.toggleMaxRequestsInput = this.notable.maxGraphRequestsCount != null;
    console.log("notable",this.notable)
  }

  get isSuperadmin() {
    return this.auth.user?.type === AdminType.SUPERADMIN;
  }

  async onSubmit() {
    if (!this.notable.phone) delete this.notable.phone;
    if (!this.notable.email) delete this.notable.email;
    if (
      this.notable.graphWithVoiceOverPrice != null &&
      (this.notable.graphWithVoiceOverPrice.toString() === '' || this.notable.graphWithVoiceOverPrice === 0)
    ) {
      delete this.notable.graphWithVoiceOverPrice;
    }

    try {
      this.error = null;
      this.isLoading = true;

      switch (this.mode) {
        case 'edit':
          let editedUser: Partial<Notable> = {};
          const editedUserId = this.notable._id;
          if (this.notable.firstName !== this.editNotableData.notable.firstName) {
            editedUser.firstName = this.notable.firstName;
          }
          if (this.notable.lastName !== this.editNotableData.notable.lastName) {
            editedUser.lastName = this.notable.lastName;
          }
          if (this.notable.handle !== this.editNotableData.notable.handle) {
            editedUser.handle = this.notable.handle;
          }
          if (this.notable.profession !== this.editNotableData.notable.profession) {
            editedUser.profession = this.notable.profession;
          }
          if (this.notable.bio !== this.editNotableData.notable.bio) {
            editedUser.bio = this.notable.bio;
          }
          if (this.notable.graphPrice !== TableUtils.convertCentsToDollars(this.editNotableData.notable.graphPrice)) {
            editedUser.graphPrice = TableUtils.convertDollarsToCents(this.notable.graphPrice);
          }
          // Handle email changes, including removal (empty string should be treated as null)
          const normalizedEmail = this.notable.email || null;
          const originalEmail = this.editNotableData.notable.email || null;
          if (normalizedEmail !== originalEmail) {
            editedUser.email = normalizedEmail;
          }
          
          // Handle phone changes, including removal (empty string should be treated as null)
          const normalizedPhone = this.notable.phone || null;
          const originalPhone = this.editNotableData.notable.phone || null;
          if (normalizedPhone !== originalPhone) {
            editedUser.phone = normalizedPhone;
          }
          if (
            this.notable.graphWithVoiceOverPrice !==
            TableUtils.convertCentsToDollars(this.editNotableData.notable.graphWithVoiceOverPrice)
          ) {
            editedUser.graphWithVoiceOverPrice = TableUtils.convertDollarsToCents(this.notable.graphWithVoiceOverPrice);
          }
          if (this.notable.brokerTakePercent !== this.editNotableData.notable.brokerTakePercent) {
            editedUser.brokerTakePercent = parseInt(this.notable.brokerTakePercent.toString());
          }
          if (this.notable.noteTakePercent !== this.editNotableData.notable.noteTakePercent) {
            editedUser.noteTakePercent = parseInt(this.notable.noteTakePercent.toString());
          }
          if (this.notable.maxGraphRequestsCount !== this.editNotableData.notable?.maxGraphRequestsCount) {
            editedUser.maxGraphRequestsCount =
              this.notable.maxGraphRequestsCount == undefined
                ? null
                : parseInt(this.notable.maxGraphRequestsCount.toString());
          }
          if (this.notable.availableForSigning !== this.editNotableData.notable.availableForSigning) {
            editedUser.availableForSigning = this.notable.availableForSigning;
          }
          if (this.hasChangedAssets.hasChangedProfilePicture) {
            if (this.profilePictureFile) {
              await this.uploadProfilePictureFile(editedUserId);
            } else {
              editedUser.profilePictureKey = null;
              editedUser.profilePicturePlaceholderBase64 = null;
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
          if (this.notable.isPasswordProtected !== this.editNotableData.notable.isPasswordProtected) {
            editedUser.isPasswordProtected = this.notable.isPasswordProtected;
          }
          if (this.notable.isPasswordProtected) {
            if (this.notable.protectedUsername !== this.editNotableData.notable.protectedUsername) {
              editedUser.protectedUsername = this.notable.protectedUsername;
            }
            if (this.notable.protectedPassword !== this.editNotableData.notable.protectedPassword) {
              editedUser.protectedPassword = this.notable.protectedPassword;
            }
          }

          await this.notableService.updateOne(editedUserId, editedUser);
          await this.toast.show('Notable updated');
          this.closeAddOrEditNotable(true);
          break;
        case 'add':
        case 'add-application':
          const oneMBInBytes = 1048576;
          if (this.profilePictureFile.file && this.profilePictureFile.file.size >= oneMBInBytes) {
            throw Error(this.entityTooLargeMessage);
          }

          if (this.introVideoFile && this.introVideoFile.size >= oneMBInBytes * 300) {
            throw Error(this.entityTooLargeMessage);
          }

          const newNotable = await this.notableService.addOne({
            ...this.notable,
            brokerTakePercent: parseInt(this.notable.brokerTakePercent.toString()),
            noteTakePercent: parseInt(this.notable.noteTakePercent.toString()),
            graphPrice: parseInt(TableUtils.convertDollarsToCents(this.notable.graphPrice).toString()),
            ...(this.notable.graphWithVoiceOverPrice && {
              graphWithVoiceOverPrice: parseInt(
                TableUtils.convertDollarsToCents(this.notable.graphWithVoiceOverPrice).toString()
              ),
            }),
            ...(this.notable.phone && {
              phone: !this.editNotableData.country
                ? formatNumber(parseNumber(this.notable.phone, 'US') as ParsedNumber, 'E.164')
                : formatNumber(parseNumber(this.notable.phone) as ParsedNumber, 'E.164'),
            }),
            maxGraphRequestsCount:
              this.notable.maxGraphRequestsCount == undefined
                ? null
                : parseInt(this.notable.maxGraphRequestsCount.toString()),
          });

          console.log("here after api call")
          const newNotableId = newNotable._id;

          if (this.profilePictureFile?.file) {
            await this.uploadProfilePictureFile(newNotableId);
          }
          console.log("here after uploading profile")

          if (this.introVideoFile?.file) {
            await this.uploadIntroVideoFile(newNotableId);
          }

          console.log("here after uploading intro")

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
        this.error = this.entityTooLargeMessage;
        return;
      }
      this.error = ErrorUtils.toString(error);
    } finally {
      this.isLoading = false;
    }
  }

  getAssetUrl(asset: ApplicantSceneAsset | NotableSceneAsset): string {
    return (asset as any).applicantSceneAssetUrl || (asset as any).notableSceneAssetUrl || '';
  }

  
  isImage(mimeType: string): boolean {
    return mimeType.startsWith('image/');
  }
  

  closeAddOrEditNotable(hasMadeChanges: boolean) {
    document.body.classList.remove('hide-scrollbar');
    this.dialogRef.close(hasMadeChanges);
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
    const {
      blob: thumbnailBlob,
      width: thumbnailWidth,
      height: thumbnailHeight,
    } = await this.fileService.getVideoThumbnail(this.introVideoFile.file);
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
        width: thumbnailWidth,
        height: thumbnailHeight,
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

  onTogglePasswordProtectChange() {
    if (!this.notable.isPasswordProtected) {
      this.notable.isPasswordProtected = true;
      return;
    }

    this.confirmationService.confirm({
      title: 'Are you sure you want to disable password protection for this notable?',
      actionMessage: 'Disable protection',
      message: 'Disabling password protection will make the notable publicly accessible on the supporter app.',
      onSuccess: () => {
        this.notable.isPasswordProtected = false;
      },
      onDismiss: () => {
        this.notable.isPasswordProtected = true;
      },
    });
  }

  onToggleMaxRequestsUntilUnavailable() {
    this.toggleMaxRequestsInput = !this.toggleMaxRequestsInput;
    if (!this.toggleMaxRequestsInput) {
      this.notable.maxGraphRequestsCount = null;
    }
  }
}
