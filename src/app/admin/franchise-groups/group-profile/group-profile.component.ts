// AI Code: Claude Sonnet 4.5 - 2025-01-11 21:30
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { FranchiseGroup } from '../franchise-groups.service';
import { FranchiseGroupsService } from '../franchise-groups.service';
import { Notable } from 'src/app/shared/models/notable';
import { GroupAssignmentService } from 'src/app/shared/services/group-assignment.service';
import { ToastService } from 'src/app/shared/services/toast.service';
import { NotableSelectionDialogComponent } from '../notables-table/notable-selection-dialog/notable-selection-dialog.component';
import { CreateEditFranchiseGroupDialogComponent } from '../create-edit-franchise-group-dialog/create-edit-franchise-group-dialog.component';
import { 
  GenericTableConfig, 
  createTableConfig,
  TableActionEvent,
  TableSelectionEvent,
  TableSortEvent,
  TableFilterEvent
} from 'src/app/shared/components/generic-table';
import { NotableService } from 'src/app/shared/services/notable.service';
import { ConfirmationService } from 'src/app/shared/services/confirmation.service';

@UntilDestroy()
@Component({
  selector: 'app-group-profile',
  templateUrl: './group-profile.component.html',
  styleUrls: ['./group-profile.component.scss'],
})
export class GroupProfileComponent implements OnInit {
  group: FranchiseGroup;
  assignedNotables: Notable[] = [];
  unassignedNotables: Notable[] = [];
  isLoadingNotables = false;
  isLoading = false;
  
  // Group name mapping for display
  groupNameMap: { [groupId: string]: string } = {};

  // Generic table configuration
  tableConfig!: GenericTableConfig<Notable>;
  searchValue = '';
  filteredNotables: Notable[] = [];

  get activeMembersCount(): number {
    return this.group?.members?.filter(m => m.status === 'active').length || 0;
  }

  get pausedMembersCount(): number {
    return this.group?.members?.filter(m => m.status === 'paused').length || 0;
  }

  getFranchiseDisplayName(franchiseId: any): string {
    if (!franchiseId) {
      return 'Unknown Franchise';
    }
    
    // If franchiseId is an object (populated franchise), return the name
    if (typeof franchiseId === 'object' && franchiseId.name) {
      return franchiseId.name;
    }
    
    // If franchiseId is a string, return it as is
    if (typeof franchiseId === 'string') {
      return franchiseId;
    }
    
    // Fallback for any other case
    return 'Unknown Franchise';
  }

  constructor(
    public route: ActivatedRoute,
    private franchiseGroupsService: FranchiseGroupsService,
    public router: Router,
    private toast: ToastService,
    private groupAssignmentService: GroupAssignmentService,
    private dialog: MatDialog,
    private notableService: NotableService,
    private confirmationService: ConfirmationService
  ) {}

  ngOnInit() {
    // Initialize the generic table configuration
    this.tableConfig = createTableConfig('franchise-group-members', this.notableService);
    
    this.route.params.pipe(untilDestroyed(this)).subscribe(async (params) => {
      const groupId = params['id'];
      if (groupId) {
        await this.loadGroup(groupId);
        await this.loadGroupNameMap();
        await this.loadAssignedNotables();
        await this.loadUnassignedNotables();
        // Ensure search filter is applied after data loads
        this.applySearchFilter();
      }
    });
  }

  async loadGroup(groupId: string) {
    try {
      this.isLoading = true;
      this.group = await this.franchiseGroupsService.getGroupWithMembers(groupId);
      console.log('Group data loaded:', this.group);
      console.log('FranchiseId type:', typeof this.group?.franchiseId);
      console.log('FranchiseId value:', this.group?.franchiseId);
    } catch (error) {
      console.error('Error loading group:', error);
      this.toast.showError(error);
    } finally {
      this.isLoading = false;
    }
  }

  async loadGroupNameMap() {
    try {
      console.log('Loading group name mapping...');
      const response = await this.franchiseGroupsService.getAll({ length: 1000 });
      console.log('All groups response:', response);
      
      // Create mapping from group ID to group name
      this.groupNameMap = {};
      response.data.forEach(group => {
        this.groupNameMap[group._id] = group.name;
      });
      
      console.log('Group name mapping loaded:', this.groupNameMap);
    } catch (error) {
      console.error('Error loading group name mapping:', error);
      this.toast.showError(error);
    }
  }

  async loadAssignedNotables() {
    if (!this.group?._id || !this.group?.members) {
      console.log('No group ID or members available for loading assigned notables');
      return;
    }
    
    try {
      console.log('Loading notables assigned to group:', this.group._id);
      this.isLoadingNotables = true;
      
      // Extract notable IDs from the group's members array
      // Handle both cases: notableId as string or as populated object with _id
      const notableIds = this.group.members.map(member => {
        const notableId = member.notableId;
        // If notableId is a string, use it directly; if it's an object, extract _id
        if (typeof notableId === 'string') {
          return notableId;
        }
        // Handle populated object case
        const notableIdObj = notableId as any;
        return notableIdObj?._id || (notableIdObj ? String(notableIdObj) : null);
      }).filter((id): id is string => id != null && typeof id === 'string'); // Filter out any null/undefined values
      
      if (notableIds.length === 0) {
        this.assignedNotables = [];
        this.filteredNotables = [];
        return;
      }
      
      // Query only the notables that are members of this group
      const response = await this.notableService.getAll({ 
        ids: notableIds.join(','),
        length: 1000 
      });
      console.log('Group members response:', response);
      
      // Use the response directly - it already contains only the group members
      this.assignedNotables = response.data || [];
      
      // Initialize filtered notables with all assigned notables
      this.filteredNotables = [...this.assignedNotables];
      
      console.log('Notables assigned to current group:', this.assignedNotables);
      console.log('Filtered notables initialized:', this.filteredNotables);
    } catch (error) {
      console.error('Error loading assigned notables:', error);
      this.toast.showError(error);
    } finally {
      this.isLoadingNotables = false;
    }
  }

  async loadUnassignedNotables() {
    try {
      console.log('Loading unassigned notables...');
      this.isLoadingNotables = true;
      const response = await this.groupAssignmentService.getUnassignedNotables({ length: 50 });
      console.log('Unassigned notables response:', response);
      this.unassignedNotables = response.data || [];
      console.log('Unassigned notables loaded:', this.unassignedNotables);
    } catch (error) {
      console.error('Error loading unassigned notables:', error);
      this.toast.showError(error);
    } finally {
      this.isLoadingNotables = false;
    }
  }

  async onNotableUnassigned(event: string) {
    if (event === 'refresh') {
      console.log('Refreshing group data after notable assignment/unassignment');
      // Add a small delay to ensure backend processing is complete
      await new Promise(resolve => setTimeout(resolve, 300));
      await this.loadGroup(this.group._id);
      await this.loadAssignedNotables();
      await this.loadUnassignedNotables();
      console.log('Group data refreshed successfully');
    }
  }

  async onNotableUpdated(event: string) {
    if (event === 'refresh') {
      console.log('Refreshing group data after notable update');
      await this.loadAssignedNotables();
      console.log('Notable data refreshed successfully');
    }
  }

  openAddNotableDialog() {
    const dialogRef = this.dialog.open(NotableSelectionDialogComponent, {
      width: '800px',
      height: '80vh',
      maxHeight: '80vh',
      data: {
        groupId: this.group._id,
        assignedNotables: this.assignedNotables
      }
    });

    dialogRef.afterClosed().pipe(untilDestroyed(this)).subscribe(async (result) => {
      if (result) {
        // Reload group to get updated members array and counts
        await this.loadGroup(this.group._id);
        await this.loadAssignedNotables();
        this.applySearchFilter();
      }
    });
  }

  openEditDialog() {
    const dialogRef = this.dialog.open(CreateEditFranchiseGroupDialogComponent, {
      width: '800px',
      data: { 
        isEdit: true,
        group: this.group
      }
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loadGroup(this.group._id);
      }
    });
  }

  goBack() {
    this.router.navigate(['/admin/franchise']);
  }

  // Generic table event handlers
  onActionExecuted(event: TableActionEvent<Notable>): void {
    console.log('Action executed:', event);
    
    switch (event.action) {
      case 'Remove from Group':
        this.removeNotableFromGroup(event.items[0]);
        break;
      case 'Remove Selected from Group':
        this.bulkRemoveNotablesFromGroup(event.items);
        break;
      default:
        console.log('Unknown action:', event.action);
    }
  }

  onSelectionChanged(event: TableSelectionEvent<Notable>): void {
    console.log('Selection changed:', event);
    // Handle selection changes if needed
  }

  onSortChanged(event: TableSortEvent): void {
    console.log('Sort changed:', event);
    // Handle sorting if needed
  }

  onFilterChanged(event: TableFilterEvent): void {
    console.log('Filter changed:', event);
    // Handle filtering if needed
  }

  onSearchChanged(searchTerm: string): void {
    console.log('Search changed:', { searchTerm, type: typeof searchTerm, length: searchTerm?.length });
    this.searchValue = searchTerm || '';
    this.applySearchFilter();
  }

  // Method to handle initial search state
  onSearchBarInitialized(): void {
    console.log('Search bar initialized, applying initial filter');
    this.applySearchFilter();
  }

  private applySearchFilter(): void {
    console.log('Applying search filter:', { 
      searchValue: this.searchValue, 
      searchValueType: typeof this.searchValue,
      searchValueLength: this.searchValue?.length,
      assignedNotablesLength: this.assignedNotables?.length || 0 
    });
    
    if (!this.assignedNotables || this.assignedNotables.length === 0) {
      this.filteredNotables = [];
      console.log('No assigned notables, setting filtered to empty');
      return;
    }

    // Check if search value is empty, null, undefined, or just whitespace
    if (!this.searchValue || this.searchValue.trim() === '') {
      this.filteredNotables = [...this.assignedNotables];
      console.log('No search term, showing all assigned notables:', this.filteredNotables.length);
    } else {
      const searchLower = this.searchValue.toLowerCase();
      this.filteredNotables = this.assignedNotables.filter(notable => 
        notable.firstName?.toLowerCase().includes(searchLower) ||
        notable.lastName?.toLowerCase().includes(searchLower) ||
        notable.fullName?.toLowerCase().includes(searchLower) ||
        notable.email?.toLowerCase().includes(searchLower) ||
        notable.status?.toLowerCase().includes(searchLower)
      );
      console.log('Search applied, filtered results:', this.filteredNotables.length);
    }
  }

  private async removeNotableFromGroup(notable: Notable) {
    this.confirmationService.confirm({
      title: 'Remove Notable from Group',
      message: `Are you sure you want to remove "${notable.fullName}" from this group?`,
      actionMessage: 'Remove',
      onSuccess: async () => {
        try {
          await this.groupAssignmentService.removeNotableFromGroup(notable._id, this.group._id);
          this.toast.show('Notable removed from group successfully');
          // Reload group to get updated members array and counts
          await this.loadGroup(this.group._id);
          await this.loadAssignedNotables();
          this.applySearchFilter();
        } catch (error) {
          this.toast.showError(error);
        }
      },
    });
  }

  private async bulkRemoveNotablesFromGroup(notables: Notable[]) {
    if (notables.length === 0) return;

    this.confirmationService.confirm({
      title: 'Remove Selected Notables from Group',
      message: `Are you sure you want to remove ${notables.length} notable(s) from this group?`,
      actionMessage: 'Remove',
      onSuccess: async () => {
        try {
          const removePromises = notables.map(notable =>
            this.groupAssignmentService.removeNotableFromGroup(notable._id, this.group._id)
          );
          await Promise.all(removePromises);
          this.toast.show(`${notables.length} notable(s) removed from group successfully`);
          // Reload group to get updated members array and counts
          await this.loadGroup(this.group._id);
          await this.loadAssignedNotables();
          this.applySearchFilter();
        } catch (error) {
          this.toast.showError(error);
        }
      },
    });
  }
}
