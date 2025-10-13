// AI Code: Claude Sonnet 4.5 - 2025-01-11 21:30
import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { FranchiseGroup } from '../franchise-groups.service';
import { FranchiseGroupsService } from '../franchise-groups.service';
import { CreateEditFranchiseGroupDialogComponent } from '../create-edit-franchise-group-dialog/create-edit-franchise-group-dialog.component';
import { ConfirmationService } from 'src/app/shared/services/confirmation.service';
import { ToastService } from 'src/app/shared/services/toast.service';

@UntilDestroy()
@Component({
  selector: 'app-franchise-groups-table',
  templateUrl: './franchise-groups-table.component.html',
  styleUrls: ['./franchise-groups-table.component.scss'],
})
export class FranchiseGroupsTableComponent implements OnInit {
  @Input() data: FranchiseGroup[] = [];
  @Input() franchiseId: string;
  @Input() isLoading = false;
  @Input() showFranchiseActions = false;
  @Output() groupUnassigned = new EventEmitter<string>();

  displayedColumns = [
    'select',
    'name',
    'slug',
    'status',
    'membersCount',
    'createdAt',
    'actions',
  ];

  constructor(
    private franchiseGroupsService: FranchiseGroupsService,
    private dialog: MatDialog,
    public router: Router,
    private confirmationService: ConfirmationService,
    private toast: ToastService
  ) {}

  ngOnInit() {}

  openGroupProfile(group: FranchiseGroup) {
    this.router.navigate(['/admin/franchise/group', group._id]);
  }

  openEditDialog(group: FranchiseGroup) {
    const dialogRef = this.dialog.open(CreateEditFranchiseGroupDialogComponent, {
      width: '800px',
      data: { isEdit: true, group }
    });

    dialogRef.afterClosed().pipe(untilDestroyed(this)).subscribe(result => {
      if (result) {
        this.groupUnassigned.emit('refresh');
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
          this.groupUnassigned.emit('refresh');
        } catch (error) {
          this.toast.showError(error);
        }
      },
    });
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
