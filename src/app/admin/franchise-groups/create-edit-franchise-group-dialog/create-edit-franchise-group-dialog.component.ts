// AI Code: Claude Sonnet 4.5 - 2025-01-11 21:30
import { Component, Inject, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { FranchiseGroup, CreateFranchiseGroupDto, UpdateFranchiseGroupDto, FranchiseGroupsService } from '../franchise-groups.service';
import { FranchiseService } from '../../franchises/franchise.service';
import { Franchise } from '../../../shared/models/franchise';
import { ToastService } from 'src/app/shared/services/toast.service';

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

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<CreateEditFranchiseGroupDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: CreateEditFranchiseGroupDialogData,
    private franchiseGroupsService: FranchiseGroupsService,
    private franchiseService: FranchiseService,
    private toast: ToastService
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
      });
    }
  }

  async saveFranchiseGroup() {
    if (this.franchiseGroupForm.invalid) {
      this.franchiseGroupForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;

    try {
      const formValue = this.franchiseGroupForm.value;

      if (this.isEditMode && this.data.group) {
        // Update existing franchise group
        const updateData: UpdateFranchiseGroupDto = {
          name: formValue.name,
          slug: formValue.slug,
          description: formValue.description,
          status: formValue.status,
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
