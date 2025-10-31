import { Component, Inject, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ToastService } from 'src/app/shared/services/toast.service';
import { UploadService } from 'src/app/shared/services/upload.service';
import { AcceptedMimeTypes, FileDetails } from 'src/app/shared/components/upload/upload.component';
import { UploadScope } from 'src/app/shared/models/upload';
import { Franchise, CreateFranchiseDto, UpdateFranchiseDto } from 'src/app/shared/models/franchise';
import { FranchiseService } from '../franchise.service';
import { Subject, takeUntil, debounceTime, distinctUntilChanged, switchMap } from 'rxjs';

export interface CreateEditFranchiseDialogData {
  mode: 'create' | 'edit';
  franchise?: Franchise;
}

@Component({
  selector: 'app-create-edit-franchise-dialog',
  templateUrl: './create-edit-franchise-dialog.component.html',
  styleUrls: ['./create-edit-franchise-dialog.component.scss']
})
export class CreateEditFranchiseDialogComponent implements OnInit, OnDestroy {
  franchiseForm: FormGroup;
  isLoading = false;
  isEditMode = false;
  
  // File upload properties - following notable pattern exactly
  heroImageFile: FileDetails;
  logoFile: FileDetails;
  hasChangedAssets = {
    hasChangedHeroImage: false,
    hasChangedLogo: false,
  };
  acceptedMimeTypes = AcceptedMimeTypes;

  // Slug auto-generation properties
  private destroy$ = new Subject<void>();
  private isSlugManuallyEdited = false;

  constructor(
    private fb: FormBuilder,
    private toast: ToastService,
    private uploadService: UploadService,
    private franchiseService: FranchiseService,
    private dialogRef: MatDialogRef<CreateEditFranchiseDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: CreateEditFranchiseDialogData
  ) {
    this.isEditMode = data.mode === 'edit';
    this.initializeForm();
  }

  ngOnInit() {
    if (this.isEditMode && this.data.franchise) {
      this.populateForm();
    }
  }

  private initializeForm() {
    this.franchiseForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      slug: ['', [Validators.required, Validators.pattern(/^[a-z0-9-]+$/)]],
      description: [''],
      heroImageKey: [''],
      heroImageUrl: [''],
      logoKey: [''],
      logoUrl: [''],
      status: ['active', Validators.required],
      stripeConnectedAccountId: ['', [this.stripeAccountIdValidator]],
      groupsSectionTitle: [''],
      groupsSectionTagline: [''],
      groupCardContent: ['']
    });

    // Set up slug auto-generation
    this.setupSlugAutoGeneration();
  }

  private populateForm() {
    const franchise = this.data.franchise;
    this.franchiseForm.patchValue({
      name: franchise.name,
      slug: franchise.slug,
      description: franchise.description,
      heroImageKey: franchise.heroImageKey,
      heroImageUrl: franchise.heroImageUrl,
      logoKey: franchise.logoKey,
      logoUrl: franchise.logoUrl,
      status: franchise.status,
      stripeConnectedAccountId: franchise.stripeConnectedAccountId,
      groupsSectionTitle: franchise.groupsSectionTitle,
      groupsSectionTagline: franchise.groupsSectionTagline,
      groupCardContent: franchise.groupCardContent
    });

    // Set existing file details for display
    if (franchise.heroImageUrl) {
      this.heroImageFile = {
        dataUrl: franchise.heroImageUrl,
      };
    }
    if (franchise.logoUrl) {
      this.logoFile = {
        dataUrl: franchise.logoUrl,
      };
    }
  }

  /**
   * Handle hero image file change - following notable pattern exactly
   */
  handleChangeHeroImage(event: FileDetails) {
    this.hasChangedAssets.hasChangedHeroImage = true;
    
    // Handle file removal (trash can clicked)
    if (!event || event === null) {
      this.heroImageFile = null;
      this.franchiseForm.patchValue({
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
      this.franchiseForm.patchValue({
        heroImageKey: '',
        heroImageUrl: ''
      });
    }
  }

  /**
   * Handle logo file change - following notable pattern exactly
   */
  handleChangeLogo(event: FileDetails) {
    this.hasChangedAssets.hasChangedLogo = true;
    
    // Handle file removal (trash can clicked)
    if (!event || event === null) {
      this.logoFile = null;
      this.franchiseForm.patchValue({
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
      this.franchiseForm.patchValue({
        logoKey: '',
        logoUrl: ''
      });
    }
  }

  /**
   * Upload hero image file - following notable pattern exactly
   */
  async uploadHeroImageFile() {
    if (this.heroImageFile?.file) {
      const uploadResponse = await this.uploadService.uploadFile({
        name: this.heroImageFile.filename || 'franchise-hero-image',
        scope: UploadScope.franchiseHeroImage,
        file: this.heroImageFile.file,
        metadata: {
          filename: this.heroImageFile.filename,
          size: this.heroImageFile.size,
          width: this.heroImageFile.width,
          height: this.heroImageFile.height,
        }
      });

      this.franchiseForm.patchValue({
        heroImageKey: uploadResponse.key,
        heroImageUrl: uploadResponse.url
      });
    }
  }

  /**
   * Upload logo file - following notable pattern exactly
   */
  async uploadLogoFile() {
    if (this.logoFile?.file) {
      const uploadResponse = await this.uploadService.uploadFile({
        name: this.logoFile.filename || 'franchise-logo',
        scope: UploadScope.franchiseLogo,
        file: this.logoFile.file,
        metadata: {
          filename: this.logoFile.filename,
          size: this.logoFile.size,
          width: this.logoFile.width,
          height: this.logoFile.height,
        }
      });

      this.franchiseForm.patchValue({
        logoKey: uploadResponse.key,
        logoUrl: uploadResponse.url
      });
    }
  }

  /**
   * Save the franchise - following notable pattern exactly
   */
  async saveFranchise() {
    if (this.franchiseForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.isLoading = true;

    try {
      // Upload files first if they have changed - following notable pattern exactly
      if (this.hasChangedAssets.hasChangedHeroImage) {
        await this.uploadHeroImageFile();
      }
      if (this.hasChangedAssets.hasChangedLogo) {
        await this.uploadLogoFile();
      }

      const formValue = this.franchiseForm.value;

      if (this.isEditMode && this.data.franchise) {
        // Update existing franchise
        await this.franchiseService.updateFranchise(this.data.franchise._id, formValue);
        this.toast.show('Franchise updated successfully');
      } else {
        // Create new franchise
        await this.franchiseService.createFranchise(formValue);
        this.toast.show('Franchise created successfully');
      }

      this.dialogRef.close(true);
    } catch (error) {
      this.toast.showError(error);
    } finally {
      this.isLoading = false;
    }
  }

  private markFormGroupTouched() {
    Object.keys(this.franchiseForm.controls).forEach(key => {
      const control = this.franchiseForm.get(key);
      control?.markAsTouched();
    });
  }

  getFieldError(fieldName: string): string {
    const control = this.franchiseForm.get(fieldName);
    if (control?.errors && control.touched) {
      if (control.errors['required']) {
        return `${fieldName} is required`;
      }
      if (control.errors['minlength']) {
        return `${fieldName} must be at least ${control.errors['minlength'].requiredLength} characters`;
      }
      if (control.errors['pattern']) {
        if (fieldName === 'stripeConnectedAccountId') {
          return 'Stripe Connected Account ID must start with "acct_" followed by alphanumeric characters';
        }
        return `${fieldName} contains invalid characters`;
      }
      if (control.errors['slugNotUnique']) {
        return 'This slug is already in use. Please choose a different one.';
      }
    }
    return '';
  }

  onCancel() {
    this.dialogRef.close(false);
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Set up slug auto-generation from name field
   */
  private setupSlugAutoGeneration() {
    // Listen to name field changes
    this.franchiseForm.get('name')?.valueChanges
      .pipe(
        takeUntil(this.destroy$),
        debounceTime(300),
        distinctUntilChanged()
      )
      .subscribe(name => {
        if (name && !this.isSlugManuallyEdited) {
          const generatedSlug = this.generateSlug(name);
          this.franchiseForm.get('slug')?.setValue(generatedSlug, { emitEvent: false });
        }
      });

    // Track manual slug edits
    this.franchiseForm.get('slug')?.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.isSlugManuallyEdited = true;
      });
  }

  /**
   * Generate slug from name
   */
  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
      .replace(/^-|-$/g, ''); // Remove leading/trailing hyphens
  }

  /**
   * Custom validator for Stripe account ID - only validates pattern when value is provided
   */
  private stripeAccountIdValidator(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    
    // If empty, it's valid (field is optional)
    if (!value || value.trim() === '') {
      return null;
    }
    
    // If has value, validate the pattern
    const pattern = /^acct_[a-zA-Z0-9]+$/;
    if (!pattern.test(value)) {
      return { pattern: true };
    }
    
    return null;
  }

}
