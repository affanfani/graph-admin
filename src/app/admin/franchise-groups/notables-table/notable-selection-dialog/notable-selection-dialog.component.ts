import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DataTableComponent } from 'src/app/shared/components/data-table.component';
import { Notable } from 'src/app/shared/models/notable';
import { NotableService } from 'src/app/shared/services/notable.service';
import { GroupAssignmentService } from 'src/app/shared/services/group-assignment.service';
import { ToastService } from 'src/app/shared/services/toast.service';

export interface NotableSelectionDialogData {
  groupId: string;
  assignedNotables: Notable[];
}

@UntilDestroy()
@Component({
  selector: 'app-notable-selection-dialog',
  templateUrl: './notable-selection-dialog.component.html',
  styleUrls: ['./notable-selection-dialog.component.scss'],
})
export class NotableSelectionDialogComponent extends DataTableComponent<Notable> implements OnInit {
  assignedNotableIds: Set<string> = new Set();
  isLoading = false;
  availableNotables: Notable[] = [];
  filteredNotables: Notable[] = [];
  searchValue = '';
  pageSize = 20;
  currentPage = 0;
  totalPages = 0;

  displayedColumns = [
    'select',
    'name',
    'email',
    'status',
  ];

  constructor(
    private notableService: NotableService,
    private groupAssignmentService: GroupAssignmentService,
    private toast: ToastService,
    public dialogRef: MatDialogRef<NotableSelectionDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public dialogData: NotableSelectionDialogData
  ) {
    super(notableService);
  }

  ngOnInit() {
    // Initialize assigned notable IDs
    this.assignedNotableIds = new Set(this.dialogData.assignedNotables.map(n => n._id));
    
    // Load all notables
    this.loadNotables();
  }

  async loadNotables() {
    try {
      this.isLoading = true;
      const response = await this.notableService.getAll({
        start: 0,
        length: 1000 // Load all notables for selection
      });
      
      // Filter out already assigned notables
      this.availableNotables = response.data.filter(notable => 
        !this.assignedNotableIds.has(notable._id)
      );
      
      // Apply search filter and pagination
      this.applySearchAndPagination();
    } catch (error) {
      console.error('Error loading notables:', error);
      this.toast.showError(error);
    } finally {
      this.isLoading = false;
    }
  }

  onSearchChanged(searchTerm: string): void {
    this.searchValue = searchTerm || '';
    this.currentPage = 0; // Reset to first page when searching
    this.applySearchAndPagination();
  }

  private applySearchAndPagination(): void {
    // Apply search filter
    if (!this.searchValue || this.searchValue.trim() === '') {
      this.filteredNotables = [...this.availableNotables];
    } else {
      const searchLower = this.searchValue.toLowerCase();
      this.filteredNotables = this.availableNotables.filter(notable => 
        notable.firstName?.toLowerCase().includes(searchLower) ||
        notable.lastName?.toLowerCase().includes(searchLower) ||
        notable.fullName?.toLowerCase().includes(searchLower) ||
        notable.email?.toLowerCase().includes(searchLower) ||
        notable.status?.toLowerCase().includes(searchLower)
      );
    }

    // Calculate pagination
    this.totalPages = Math.ceil(this.filteredNotables.length / this.pageSize);
    this.dataLength = this.filteredNotables.length;
    
    // Get current page data
    const startIndex = this.currentPage * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.data = this.filteredNotables.slice(startIndex, endIndex);
  }

  onPageChange(event: any): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.applySearchAndPagination();
  }

  get paginatedNotables(): Notable[] {
    return this.data;
  }

  async addSelectedNotablesToGroup() {
    const selectedNotables = this.selection.selected.map(id =>
      this.availableNotables.find(notable => notable._id === id)
    ).filter(Boolean);

    if (selectedNotables.length === 0) {
      this.toast.show('Please select at least one notable to add to the group');
      return;
    }

    try {
      this.isLoading = true;
      
      // Add each selected notable to the group
      const addPromises = selectedNotables.map(notable =>
        this.groupAssignmentService.assignNotableToGroup(notable._id, this.dialogData.groupId)
      );
      
      await Promise.all(addPromises);
      
      this.toast.show(`${selectedNotables.length} notable(s) added to group successfully`);
      this.dialogRef.close(true);
    } catch (error) {
      console.error('Error adding notables to group:', error);
      this.toast.showError(error);
    } finally {
      this.isLoading = false;
    }
  }

  cancel() {
    this.dialogRef.close(false);
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'active': return 'active';
      case 'paused': return 'warning';
      case 'inactive': return 'inactive';
      default: return 'inactive';
    }
  }
}
