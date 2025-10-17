import { Component, EventEmitter, Input, OnInit, OnChanges, Output } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DataTableComponent } from 'src/app/shared/components/data-table.component';
import { ConfirmationService } from 'src/app/shared/services/confirmation.service';
import { ToastService } from 'src/app/shared/services/toast.service';
import { Notable } from 'src/app/shared/models/notable';
import { NotableService } from 'src/app/shared/services/notable.service';
import { GroupAssignmentService } from 'src/app/shared/services/group-assignment.service';
import { NotableSelectionDialogComponent } from './notable-selection-dialog/notable-selection-dialog.component';

@UntilDestroy()
@Component({
  selector: 'app-notables-table',
  templateUrl: './notables-table.component.html',
  styleUrls: ['./notables-table.component.scss'],
})
export class NotablesTableComponent extends DataTableComponent<Notable> implements OnInit, OnChanges {
  @Input() data: Notable[] = [];
  @Input() groupId: string;
  @Input() isLoading = false;
  @Output() notableUpdated = new EventEmitter<string>();

  // Additional properties for template compatibility
  dataTable: Notable[];

  displayedColumns = [
    'select',
    'name',
    'email',
    'status',
    'joinedAt',
  ];

  showDefaultPaginator = false; // Paginator will be handled by parent if needed

  constructor(
    private notableService: NotableService,
    private groupAssignmentService: GroupAssignmentService,
    private dialog: MatDialog,
    private confirmationService: ConfirmationService,
    private toast: ToastService
  ) {
    super(notableService);
  }

  ngOnInit() {
    // Data is passed via @Input, so no need to call super.ngOnInit() for fetching
    this.dataTable = this.data;
  }

  ngOnChanges() {
    this.dataTable = this.data;
    this.dataLength = this.data.length;
  }

  openNotableSelectionDialog() {
    const dialogRef = this.dialog.open(NotableSelectionDialogComponent, {
      width: '800px',
      data: {
        groupId: this.groupId,
        assignedNotables: this.data
      }
    });

    dialogRef.afterClosed().pipe(untilDestroyed(this)).subscribe(result => {
      if (result) {
        this.notableUpdated.emit('refresh');
      }
    });
  }

  async removeNotableFromGroup(notable: Notable) {
    this.confirmationService.confirm({
      title: 'Remove Notable from Group',
      message: `Are you sure you want to remove "${notable.fullName}" from this group?`,
      actionMessage: 'Remove',
      onSuccess: async () => {
        try {
          await this.groupAssignmentService.removeNotableFromGroup(notable._id, this.groupId);
          this.toast.show('Notable removed from group successfully');
          this.notableUpdated.emit('refresh');
        } catch (error) {
          this.toast.showError(error);
        }
      },
    });
  }

  async bulkRemoveNotablesFromGroup() {
    const selectedNotables = this.selection.selected.map(id =>
      this.data.find(notable => notable._id === id)
    ).filter(Boolean);

    if (selectedNotables.length === 0) return;

    this.confirmationService.confirm({
      title: 'Remove Selected Notables',
      message: `Are you sure you want to remove ${selectedNotables.length} notable(s) from this group?`,
      actionMessage: 'Remove',
      onSuccess: async () => {
        try {
          const removePromises = selectedNotables.map(notable =>
            this.groupAssignmentService.removeNotableFromGroup(notable._id, this.groupId)
          );
          await Promise.all(removePromises);
          this.toast.show(`${selectedNotables.length} notable(s) removed from group successfully`);
          this.selection.clear();
          this.notableUpdated.emit('refresh');
        } catch (error) {
          this.toast.showError(error);
        }
      },
    });
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'active': return 'active';
      case 'paused': return 'warning';
      case 'inactive': return 'inactive';
      default: return 'inactive';
    }
  }

  getJoinedDate(notable: Notable): string {
    // This would need to be implemented based on your data structure
    // For now, returning a placeholder
    return 'N/A';
  }
}
