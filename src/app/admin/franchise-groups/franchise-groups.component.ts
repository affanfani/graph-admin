// AI Code: Claude Sonnet 4.5 - 2025-01-11 21:30
import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DataTableComponent } from 'src/app/shared/components/data-table.component';
import { FranchiseGroup } from './franchise-groups.service';
import { FranchiseGroupsService } from './franchise-groups.service';
import { CreateEditFranchiseGroupDialogComponent } from './create-edit-franchise-group-dialog/create-edit-franchise-group-dialog.component';
import { ConfirmationService } from 'src/app/shared/services/confirmation.service';
import { ToastService } from 'src/app/shared/services/toast.service';
import { FranchiseService } from '../franchises/franchise.service';
import { Franchise } from 'src/app/shared/models/franchise';

@UntilDestroy()
@Component({
  selector: 'app-franchise-groups',
  templateUrl: './franchise-groups.component.html',
  styleUrls: ['./franchise-groups.component.scss'],
})
export class FranchiseGroupsComponent extends DataTableComponent<FranchiseGroup> implements OnInit {
  displayedColumns = [
    'select',
    'name',
    'slug',
    'franchise',
    'status',
    'membersCount',
    'createdAt',
  ];

  // Additional properties for template compatibility
  dataTable: FranchiseGroup[];
  showDefaultPaginator = true;
  franchiseNameMap: { [franchiseId: string]: string } = {};

  constructor(
    private franchiseGroupsService: FranchiseGroupsService,
    private franchiseService: FranchiseService,
    private dialog: MatDialog,
    public router: Router,
    private confirmationService: ConfirmationService,
    private toast: ToastService
  ) {
    super(franchiseGroupsService);
  }

  async ngOnInit() {
    super.ngOnInit();
    await this.loadFranchiseNameMap();
  }

  async loadFranchiseNameMap() {
    try {
      console.log('Loading franchise name mapping...');
      const response = await this.franchiseService.getAll({ length: 1000 });
      console.log('Franchises response:', response);
      
      this.franchiseNameMap = {};
      (response.data || []).forEach((franchise: Franchise) => {
        this.franchiseNameMap[franchise._id] = franchise.name;
      });
      
      console.log('Franchise name map loaded:', this.franchiseNameMap);
    } catch (error) {
      console.error('Error loading franchise names:', error);
      this.toast.showError(error);
    }
  }

  getFranchiseName(franchiseId: string): string {
    if (!franchiseId) {
      return 'Unknown Franchise';
    }
    
    return this.franchiseNameMap[franchiseId] || franchiseId;
  }

  openCreateDialog() {
    const dialogRef = this.dialog.open(CreateEditFranchiseGroupDialogComponent, {
      width: '90vw',
      maxWidth: '800px',
      maxHeight: '90vh',
      panelClass: 'responsive-dialog',
      data: { isEdit: false }
    });

    dialogRef.afterClosed().pipe(untilDestroyed(this)).subscribe(result => {
      if (result) {
        this.reloadData();
      }
    });
  }

  openGroupProfile(group: FranchiseGroup) {
    this.router.navigate(['/admin/franchise/group', group._id]);
  }

  openEditDialog(group: FranchiseGroup) {
    const dialogRef = this.dialog.open(CreateEditFranchiseGroupDialogComponent, {
      width: '90vw',
      maxWidth: '800px',
      maxHeight: '90vh',
      panelClass: 'responsive-dialog',
      data: { isEdit: true, group }
    });

    dialogRef.afterClosed().pipe(untilDestroyed(this)).subscribe(result => {
      if (result) {
        this.reloadData();
      }
    });
  }

  async deleteFranchiseGroup(group: FranchiseGroup) {
    this.confirmationService.confirm({
      title: 'Delete Franchise Group',
      message: `Are you sure you want to delete "${group.name}"? This action cannot be undone.`,
      actionMessage: 'Delete',
      onSuccess: async () => {
        try {
          await this.franchiseGroupsService.deleteFranchiseGroup(group._id);
          this.toast.show('Franchise group deleted successfully');
          this.reloadData();
        } catch (error) {
          this.toast.showError(error);
        }
      },
    });
  }

  async bulkDeleteFranchiseGroups() {
    const selectedGroups = this.selection.selected.map(id => 
      this.data.find(group => group._id === id)
    ).filter(Boolean);

    if (selectedGroups.length === 0) return;

    this.confirmationService.confirm({
      title: 'Delete Selected Groups',
      message: `Are you sure you want to delete ${selectedGroups.length} franchise group(s)? This action cannot be undone.`,
      actionMessage: 'Delete',
      onSuccess: async () => {
        try {
          const deletePromises = selectedGroups.map(group => 
            this.franchiseGroupsService.deleteFranchiseGroup(group._id)
          );
          await Promise.all(deletePromises);
          this.toast.show(`${selectedGroups.length} franchise group(s) deleted successfully`);
          this.selection.clear();
          this.reloadData();
        } catch (error) {
          this.toast.showError(error);
        }
      },
    });
  }

  async bulkUpdateStatus(status: 'active' | 'upcoming' | 'completed') {
    const selectedGroups = this.selection.selected.map(id => 
      this.data.find(group => group._id === id)
    ).filter(Boolean);

    if (selectedGroups.length === 0) return;

    try {
      const updatePromises = selectedGroups.map(group => 
        this.franchiseGroupsService.updateFranchiseGroup(group._id, { status })
      );
      await Promise.all(updatePromises);
      this.toast.show(`${selectedGroups.length} franchise group(s) updated successfully`);
      this.selection.clear();
      this.reloadData();
    } catch (error) {
      this.toast.showError(error);
    }
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'active': return 'active';
      case 'upcoming': return 'warning';
      case 'completed': return 'inactive';
      default: return 'inactive';
    }
  }

  getMembersCount(group: FranchiseGroup): number {
    return group.members ? group.members.filter(member => member.status === 'active').length : 0;
  }
}
