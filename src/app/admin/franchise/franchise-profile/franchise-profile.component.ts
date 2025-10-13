// AI Code: Claude Sonnet 4.5 - 2025-01-11 21:30
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { MatDialog } from '@angular/material/dialog';
import { Franchise } from 'src/app/shared/models/franchise';
import { FranchiseService } from '../../franchises/franchise.service';
import { FranchiseGroup } from '../../franchise-groups/franchise-groups.service';
import { FranchiseGroupsService } from '../../franchise-groups/franchise-groups.service';
import { ToastService } from 'src/app/shared/services/toast.service';
import { CreateEditFranchiseDialogComponent } from '../../franchises/create-edit-franchise-dialog/create-edit-franchise-dialog.component';
import { CreateEditFranchiseGroupDialogComponent } from '../../franchise-groups/create-edit-franchise-group-dialog/create-edit-franchise-group-dialog.component';

@UntilDestroy()
@Component({
  selector: 'app-franchise-profile',
  templateUrl: './franchise-profile.component.html',
  styleUrls: ['./franchise-profile.component.scss'],
})
export class FranchiseProfileComponent implements OnInit {
  franchise: Franchise;
  assignedGroups: FranchiseGroup[] = [];
  isLoadingGroups = false;
  isLoading = false;

  get activeGroupsCount(): number {
    return this.assignedGroups?.filter(g => g.status === 'active').length || 0;
  }

  get totalMembersCount(): number {
    return this.assignedGroups?.reduce((total, group) => {
      return total + (group.members?.length || 0);
    }, 0) || 0;
  }

  constructor(
    public route: ActivatedRoute,
    private franchiseService: FranchiseService,
    private franchiseGroupsService: FranchiseGroupsService,
    public router: Router,
    private toast: ToastService,
    private dialog: MatDialog
  ) {}

  ngOnInit() {
    this.route.params.pipe(untilDestroyed(this)).subscribe(async (params) => {
      const franchiseId = params['id'];
      if (franchiseId) {
        await this.loadFranchise(franchiseId);
        await this.loadAssignedGroups();
      }
    });

    this.franchiseService
      .dataChanged$()
      .pipe(untilDestroyed(this))
      .subscribe(async () => {
        await this.refreshFranchise();
      });

    this.franchiseGroupsService
      .dataChanged$()
      .pipe(untilDestroyed(this))
      .subscribe(async () => {
        await this.loadAssignedGroups();
      });
  }

  async refreshFranchise() {
    if (this.franchise?._id) {
      this.franchise = await this.franchiseService.getOne(this.franchise._id);
    }
  }

  async loadFranchise(franchiseId: string) {
    try {
      this.isLoading = true;
      this.franchise = await this.franchiseService.getOne(franchiseId);
    } catch (error) {
      console.error('Error loading franchise:', error);
      this.toast.showError(error);
    } finally {
      this.isLoading = false;
    }
  }

  async loadAssignedGroups() {
    if (!this.franchise?._id) {
      console.log('No franchise ID available for loading assigned groups');
      return;
    }
    
    try {
      console.log('Loading assigned groups for franchise ID:', this.franchise._id);
      this.isLoadingGroups = true;
      const response = await this.franchiseGroupsService.getAll({ 
        start: 0, 
        length: 1000,
        franchiseId: this.franchise._id 
      });
      console.log('Assigned groups response:', response);
      this.assignedGroups = response.data || [];
      console.log('Assigned groups loaded:', this.assignedGroups);
    } catch (error) {
      console.error('Error loading assigned groups:', error);
      this.toast.showError(error);
    } finally {
      this.isLoadingGroups = false;
    }
  }

  async onGroupUnassigned(event: string) {
    if (event === 'refresh') {
      console.log('Refreshing franchise data after group assignment/unassignment');
      // Add a small delay to ensure backend processing is complete
      await new Promise(resolve => setTimeout(resolve, 300));
      await this.loadFranchise(this.franchise._id);
      await this.loadAssignedGroups();
      console.log('Franchise data refreshed successfully');
    }
  }

  openEditDialog() {
    const dialogRef = this.dialog.open(CreateEditFranchiseDialogComponent, {
      width: '600px',
      data: { mode: 'edit', franchise: this.franchise },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.refreshFranchise();
      }
    });
  }

  openCreateGroupDialog() {
    const dialogRef = this.dialog.open(CreateEditFranchiseGroupDialogComponent, {
      width: '800px',
      data: { 
        isEdit: false,
        franchiseId: this.franchise._id,
        franchiseName: this.franchise.name
      }
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loadAssignedGroups();
      }
    });
  }

  goBack() {
    this.router.navigate(['/admin/franchise']);
  }
}
