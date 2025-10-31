// AI Code: Claude Sonnet 4.5 - 2025-01-11 21:30
import { Component, Inject, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { FranchiseGroup, CreateFranchiseGroupDto, UpdateFranchiseGroupDto, FranchiseGroupsService } from '../franchise-groups.service';
import { FranchiseService } from '../../franchises/franchise.service';
import { Franchise } from '../../../shared/models/franchise';
import { ToastService } from 'src/app/shared/services/toast.service';
import { UploadService } from 'src/app/shared/services/upload.service';
import { AcceptedMimeTypes, FileDetails } from 'src/app/shared/components/upload/upload.component';
import { UploadScope } from 'src/app/shared/models/upload';

export interface CreateEditFranchiseGroupDialogData {
  isEdit: boolean;
  group?: FranchiseGroup;
  franchiseId?: string;
  franchiseName?: string;
}

@UntilDestroy()
@Component({
  selector: 'app-create-edit-franchise-group-dialog',
  templateUrl: './create-edit-franchise-group-dialog.component.html',
  styleUrls: ['./create-edit-franchise-group-dialog.component.scss'],
})
export class CreateEditFranchiseGroupDialogComponent implements OnInit, OnDestroy {
  franchiseGroupForm: FormGroup;
  isEditMode: boolean;
  franchises: Franchise[] = [];
  isLoading = false;
  
  // File upload properties
  heroImageFile: FileDetails;
  logoFile: FileDetails;
  hasChangedAssets = {
    hasChangedHeroImage: false,
    hasChangedLogo: false,
  };
  acceptedMimeTypes = AcceptedMimeTypes;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<CreateEditFranchiseGroupDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: CreateEditFranchiseGroupDialogData,
    private franchiseGroupsService: FranchiseGroupsService,
    private franchiseService: FranchiseService,
    private toast: ToastService,
    private uploadService: UploadService
  ) {
    this.isEditMode = data.isEdit;
    this.initializeForm();
  }

  ngOnInit() {
    this.loadFranchises();
    if (this.isEditMode && this.data.group) {
      this.populateForm();
    }
  }

  ngOnDestroy() {
    // untilDestroyed will handle cleanup
  }

  private initializeForm() {
    this.franchiseGroupForm = this.fb.group({
      franchiseId: [this.data.franchiseId || '', Validators.required],
      name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      slug: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50), Validators.pattern(/^[a-z0-9-]+$/)]],
      description: ['', Validators.maxLength(500)],
      status: ['active', Validators.required],
      groupTitle: ['', Validators.maxLength(100)],
      groupTagline: ['', Validators.maxLength(200)],
      heroImageKey: [''],
      heroImageUrl: [''],
      logoKey: [''],
      logoUrl: [''],
    });

    // Auto-generate slug from name
    this.franchiseGroupForm.get('name')?.valueChanges
      .pipe(untilDestroyed(this))
      .subscribe(name => {
        if (name && !this.isEditMode) {
          const slug = name.toLowerCase()
            .replace(/[^a-z0-9\s-]/g, '')
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-')
            .trim();
          this.franchiseGroupForm.patchValue({ slug }, { emitEvent: false });
        }
      });
  }

  private async loadFranchises() {
    try {
      const response = await this.franchiseService.getAll({ start: 0, length: 1000 });
      this.franchises = response.data;
    } catch (error) {
      this.toast.showError('Failed to load franchises');
    }
  }

  private populateForm() {
    if (this.data.group) {
      this.franchiseGroupForm.patchValue({
        franchiseId: this.data.group.franchiseId,
        name: this.data.group.name,
        slug: this.data.group.slug,
        description: this.data.group.description,
        status: this.data.group.status,
        groupTitle: this.data.group.groupTitle,
        groupTagline: this.data.group.groupTagline,
        heroImageKey: this.data.group.heroImageKey,
        heroImageUrl: this.data.group.heroImageUrl,
        logoKey: this.data.group.logoKey,
        logoUrl: this.data.group.logoUrl,
      });

      // Set existing file details for display
      if (this.data.group.heroImageUrl) {
        this.heroImageFile = {
          dataUrl: this.data.group.heroImageUrl,
        };
      }
      if (this.data.group.logoUrl) {
        this.logoFile = {
          dataUrl: this.data.group.logoUrl,
        };
      }
    }
  }

  async saveFranchiseGroup() {
    if (this.franchiseGroupForm.invalid) {
      this.franchiseGroupForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;

    try {
      // Upload files first if they have changed
      if (this.hasChangedAssets.hasChangedHeroImage) {
        await this.uploadHeroImageFile();
      }
      if (this.hasChangedAssets.hasChangedLogo) {
        await this.uploadLogoFile();
      }

      const formValue = this.franchiseGroupForm.value;

      if (this.isEditMode && this.data.group) {
        // Update existing franchise group
        const updateData: UpdateFranchiseGroupDto = {
          name: formValue.name,
          slug: formValue.slug,
          description: formValue.description,
          status: formValue.status,
          groupTitle: formValue.groupTitle,
          groupTagline: formValue.groupTagline,
          heroImageKey: formValue.heroImageKey,
          heroImageUrl: formValue.heroImageUrl,
          logoKey: formValue.logoKey,
          logoUrl: formValue.logoUrl,
        };
        await this.franchiseGroupsService.updateFranchiseGroup(this.data.group._id, updateData);
        this.toast.show('Franchise group updated successfully');
      } else {
        // Create new franchise group
        const createData: CreateFranchiseGroupDto = {
          franchiseId: formValue.franchiseId,
          name: formValue.name,
          slug: formValue.slug,
          description: formValue.description,
          status: formValue.status,
          groupTitle: formValue.groupTitle,
          groupTagline: formValue.groupTagline,
          heroImageKey: formValue.heroImageKey,
          heroImageUrl: formValue.heroImageUrl,
          logoKey: formValue.logoKey,
          logoUrl: formValue.logoUrl,
        };
        await this.franchiseGroupsService.createFranchiseGroup(createData);
        this.toast.show('Franchise group created successfully');
      }

      this.dialogRef.close(true);
    } catch (error) {
      this.toast.showError(error);
    } finally {
      this.isLoading = false;
    }
  }

  cancel() {
    this.dialogRef.close(false);
  }

  /**
   * Handle hero image file change - following franchise pattern exactly
   */
  handleChangeHeroImage(event: FileDetails) {
    this.hasChangedAssets.hasChangedHeroImage = true;
    
    // Handle file removal (trash can clicked)
    if (!event || event === null) {
      this.heroImageFile = null;
      this.franchiseGroupForm.patchValue({
        heroImageKey: '',
        heroImageUrl: ''
      });
      return;
    }
    
    // Handle new file selection
    if (event && event.file != null) {
      this.heroImageFile = event;
      return;
    }
    
    // Handle file removal via filename check
    if (event && event.hasOwnProperty('filename') && event.filename == undefined) {
      this.heroImageFile = null;
      this.franchiseGroupForm.patchValue({
        heroImageKey: '',
        heroImageUrl: ''
      });
    }
  }

  /**
   * Handle logo file change - following franchise pattern exactly
   */
  handleChangeLogo(event: FileDetails) {
    this.hasChangedAssets.hasChangedLogo = true;
    
    // Handle file removal (trash can clicked)
    if (!event || event === null) {
      this.logoFile = null;
      this.franchiseGroupForm.patchValue({
        logoKey: '',
        logoUrl: ''
      });
      return;
    }
    
    // Handle new file selection
    if (event && event.file != null) {
      this.logoFile = event;
      return;
    }
    
    // Handle file removal via filename check
    if (event && event.hasOwnProperty('filename') && event.filename == undefined) {
      this.logoFile = null;
      this.franchiseGroupForm.patchValue({
        logoKey: '',
        logoUrl: ''
      });
    }
  }

  /**
   * Upload hero image file - following franchise pattern exactly
   */
  async uploadHeroImageFile() {
    if (this.heroImageFile?.file) {
      const uploadResponse = await this.uploadService.uploadFile({
        name: this.heroImageFile.filename || 'franchise-group-hero-image',
        scope: UploadScope.franchiseGroupHeroImage,
        file: this.heroImageFile.file,
        metadata: {
          filename: this.heroImageFile.filename,
          size: this.heroImageFile.size,
          width: this.heroImageFile.width,
          height: this.heroImageFile.height,
        }
      });

      this.franchiseGroupForm.patchValue({
        heroImageKey: uploadResponse.key,
        heroImageUrl: uploadResponse.url
      });
    }
  }

  /**
   * Upload logo file - following franchise pattern exactly
   */
  async uploadLogoFile() {
    if (this.logoFile?.file) {
      const uploadResponse = await this.uploadService.uploadFile({
        name: this.logoFile.filename || 'franchise-group-logo',
        scope: UploadScope.franchiseGroupLogo,
        file: this.logoFile.file,
        metadata: {
          filename: this.logoFile.filename,
          size: this.logoFile.size,
          width: this.logoFile.width,
          height: this.logoFile.height,
        }
      });

      this.franchiseGroupForm.patchValue({
        logoKey: uploadResponse.key,
        logoUrl: uploadResponse.url
      });
    }
  }

  getFieldError(fieldName: string): string {
    const field = this.franchiseGroupForm.get(fieldName);
    if (field?.errors && field.touched) {
      if (field.errors['required']) return `${fieldName} is required`;
      if (field.errors['minlength']) return `${fieldName} must be at least ${field.errors['minlength'].requiredLength} characters`;
      if (field.errors['maxlength']) return `${fieldName} must be no more than ${field.errors['maxlength'].requiredLength} characters`;
      if (field.errors['pattern']) return `${fieldName} must contain only lowercase letters, numbers, and hyphens`;
    }
    return '';
  }
}
