// AI Code: Claude Sonnet 4.5 - 2025-01-11 21:30
import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DataTableComponent } from 'src/app/shared/components/data-table.component';
import { Franchise } from 'src/app/shared/models/franchise';
import { FranchiseService } from './franchise.service';
import { CreateEditFranchiseDialogComponent } from './create-edit-franchise-dialog/create-edit-franchise-dialog.component';
import { ConfirmationService } from 'src/app/shared/services/confirmation.service';
import { ToastService } from 'src/app/shared/services/toast.service';

@UntilDestroy()
@Component({
  selector: 'app-franchises',
  templateUrl: './franchises.component.html',
  styleUrls: ['./franchises.component.scss'],
})
export class FranchisesComponent extends DataTableComponent<Franchise> implements OnInit {
  displayedColumns = [
    'select',
    'name',
    'slug',
    'status',
    'groupsCount',
    'createdAt',
  ];

  // Additional properties for template compatibility
  dataTable: Franchise[];
  showDefaultPaginator = true;

  constructor(
    private franchiseService: FranchiseService,
    private dialog: MatDialog,
    private confirmationService: ConfirmationService,
    private toast: ToastService,
    public router: Router
  ) {
    super(franchiseService);
  }

  async ngOnInit() {
    super.ngOnInit();
  }

  /**
   * Open dialog to create a new franchise
   */
  openCreateDialog() {
    const dialogRef = this.dialog.open(CreateEditFranchiseDialogComponent, {
      width: '90vw',
      maxWidth: '800px',
      maxHeight: '90vh',
      data: { mode: 'create' },
      panelClass: 'responsive-dialog'
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.refreshData();
      }
    });
  }

  /**
   * Navigate to franchise profile page
   */
  openFranchiseProfile(franchise: Franchise) {
    this.router.navigate(['/admin/franchise/profile', franchise._id]);
  }

  /**
   * Open dialog to edit an existing franchise
   */
  openEditDialog(franchise: Franchise) {
    const dialogRef = this.dialog.open(CreateEditFranchiseDialogComponent, {
      width: '90vw',
      maxWidth: '800px',
      maxHeight: '90vh',
      data: { mode: 'edit', franchise },
      panelClass: 'responsive-dialog'
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.refreshData();
      }
    });
  }

  /**
   * Delete a franchise with confirmation
   */
  async deleteFranchise(franchise: Franchise) {
    this.confirmationService.confirm({
      title: 'Delete Franchise',
      message: `Are you sure you want to delete "${franchise.name}"? This action cannot be undone.`,
      onSuccess: async () => {
        try {
          await this.franchiseService.deleteFranchise(franchise._id);
          this.toast.show('Franchise deleted successfully');
          this.refreshData();
        } catch (error) {
          this.toast.showError(error);
        }
      },
    });
  }

  /**
   * Bulk delete selected franchises
   */
  async bulkDeleteFranchises() {
    if (this.selection.selected.length === 0) {
      this.toast.show('Please select franchises to delete');
      return;
    }

    this.confirmationService.confirm({
      title: 'Delete Franchises',
      message: `Are you sure you want to delete ${this.selection.selected.length} franchise(s)? This action cannot be undone.`,
      onSuccess: async () => {
        try {
          const selectedIds = this.selection.selected;
          const deletePromises = selectedIds.map((id) =>
            this.franchiseService.deleteFranchise(id)
          );
          await Promise.all(deletePromises);
          this.toast.show(`${selectedIds.length} franchises deleted successfully`);
          this.selection.clear();
          this.refreshData();
        } catch (error) {
          this.toast.showError(error);
        }
      },
    });
  }

  /**
   * Bulk update franchise status
   */
  async bulkUpdateStatus(status: 'active' | 'archived') {
    if (this.selection.selected.length === 0) {
      this.toast.show('Please select franchises to update');
      return;
    }

    try {
      const selectedIds = this.selection.selected;
      const updatePromises = selectedIds.map((id) =>
        this.franchiseService.updateFranchise(id, { status })
      );
      await Promise.all(updatePromises);
      this.toast.show(`${selectedIds.length} franchises updated successfully`);
      this.selection.clear();
      this.refreshData();
    } catch (error) {
      this.toast.showError(error);
    }
  }

  /**
   * Refresh the data table
   */
  private refreshData() {
    this.ngOnInit();
  }
}
