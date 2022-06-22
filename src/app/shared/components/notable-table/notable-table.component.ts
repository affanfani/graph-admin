import { Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { User, UserStatus } from '../../models/user';
import { OverviewService } from '../../services/overview.service';
import { ToastService } from '../../services/toast.service';
import { UserService } from '../../services/user.service';
import { DataTableComponent } from '../data-table.component';

@Component({
  selector: 'app-notable-table',
  templateUrl: './notable-table.component.html',
  styleUrls: ['./notable-table.component.scss'],
})
export class NotableTableComponent extends DataTableComponent<User> implements OnInit, OnChanges {
  displayedColumns = [
    'select',
    'profilePictureUrl',
    'status',
    'lastActivity',
    'graphPrice',
    'brokerTake',
    'potentialEarnings',
    'earnings',
  ];

  userStatuses = { ...UserStatus };

  @Input() isLoading = false;
  @Input() data: User[];
  @Input() take: number;

  constructor(
    public route: ActivatedRoute,
    private userService: UserService,
    public router: Router,
    private toast: ToastService,
    public overviewService: OverviewService
  ) {
    super(userService);
  }

  ngOnInit() {}

  ngOnChanges(changes: SimpleChanges): void {
    this.data = changes.data.currentValue;
  }

  async changeNotableStatus(id: string, status: UserStatus) {
    try {
      this.error = null;
      this.isLoading = true;

      await this.userService.updateOne(id, { status });
      this.toast.show('User updated');
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }

  async changeMultipleNotableStatus(status: UserStatus) {
    try {
      this.error = null;
      this.isLoading = true;

      for (const item of this.selection.selected) {
        await this.userService.updateOne(item, { status });
      }
      this.toast.show('Users updated');
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }
}
