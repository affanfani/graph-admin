import { Component, OnInit } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DataTableComponent } from 'src/app/shared/components/data-table.component';
import { Request } from 'src/app/shared/models/request';
import { RequestService } from 'src/app/shared/services/request.service';

@UntilDestroy()
@Component({
  selector: 'app-requests',
  templateUrl: './requests.component.html',
  styleUrls: ['./requests.component.scss'],
})
export class RequestsComponent extends DataTableComponent<Request> implements OnInit {
  constructor(private requestService: RequestService) {
    super(requestService);
  }

  error: any;
  // displayedColumns = ['select', 'name', 'preview', 'status', 'notableInfo', 'createdAt'];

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
