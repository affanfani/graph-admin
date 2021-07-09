import { Component, OnInit } from '@angular/core';
import { untilDestroyed } from '@ngneat/until-destroy';
import { DataTableComponent } from 'src/app/shared/components/data-table.component';
import { PagedResponse } from 'src/app/shared/models/paged-response';
import { TableQueryParams } from 'src/app/shared/models/table-query-params';
import { UserService } from 'src/app/shared/services/user.service';

@Component({
  selector: 'app-demo-selection',
  templateUrl: './demo-selection.component.html',
  styleUrls: ['./demo-selection.component.scss'],
})
export class DemoSelectionComponent extends DataTableComponent implements OnInit {
  displayedColumns = ['select', 'profilePictureUrl', 'firstName', 'lastName', 'email', 'createdAt', 'status'];

  constructor(private userService: UserService) {
    super();
  }

  async fetchData(params: TableQueryParams): Promise<PagedResponse<any>> {
    return this.userService.getAll(params);
  }

  ngOnInit() {
    super.ngOnInit();

    this.userService
      .dataChanged$()
      .pipe(untilDestroyed(this))
      .subscribe(() => {
        this.reloadData();
      });
  }
}
