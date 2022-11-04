import { Component, OnInit } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DataTableComponent } from 'src/app/shared/components/data-table.component';
import { SortColumnType } from 'src/app/shared/components/sort-by-column-name/sort-by-column-name.component';
import { StatusEntity } from 'src/app/shared/components/sort-by-status/sort-by-status.component';
import { Request } from 'src/app/shared/models/request';
import { RequestService } from 'src/app/shared/services/request.service';

@UntilDestroy()
@Component({
  selector: 'app-requests',
  templateUrl: './requests.component.html',
  styleUrls: ['./requests.component.scss'],
})
export class RequestsComponent extends DataTableComponent<Request> implements OnInit {
  error: any;
  statusEntity = StatusEntity;
  sortColumnType = SortColumnType;
  displayedColumns = ['select', 'clientName', 'orderId', 'notableName', 'status', 'totalCost', 'orderDate'];

  constructor(private requestService: RequestService) {
    super(requestService);
  }

  async ngOnInit() {
    super.ngOnInit();

    this.requestService
      .dataChanged$()
      .pipe(untilDestroyed(this))
      .subscribe(() => {
        this.reloadData();
      });
  }
}
