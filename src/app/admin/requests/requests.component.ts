import { Component, OnInit } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DataTableComponent } from 'src/app/shared/components/data-table.component';
import { SortColumnType } from 'src/app/shared/components/sort-by-column-name/sort-by-column-name.component';
import { StatusEntity } from 'src/app/shared/components/sort-by-status/sort-by-status.component';
import { Request, RequestPaymentStatus, RequestStatus } from 'src/app/shared/models/request';
import { ExportService } from 'src/app/shared/services/export.service';
import { RequestService } from 'src/app/shared/services/request.service';
import { TableUtils } from 'src/app/shared/utils/table.utils';
import { AssetType } from '../../shared/models/asset';
import { ConfirmationService } from 'src/app/shared/services/confirmation.service';

@UntilDestroy()
@Component({
  selector: 'app-requests',
  templateUrl: './requests.component.html',
  styleUrls: ['./requests.component.scss'],
})
export class RequestsComponent extends DataTableComponent<Request> implements OnInit {
  exportLoading = false;
  error: any;
  statusEntity = StatusEntity;
  sortColumnType = SortColumnType;
  displayedColumns = [
    'select',
    'clientName',
    'orderId',
    'notableName',
    'status',
    'totalCost',
    'paymentStatus',
    'orderDate',
    'preview',
  ];
  AssetType = AssetType;

  paymentStatusColors = {
    [RequestPaymentStatus.REFUNDED]: 'warn',
    [RequestPaymentStatus.PENDING]: 'basic',
    [RequestPaymentStatus.PAID]: 'success',
    [RequestPaymentStatus.PARTIALLY_REFUNDED]: 'info',
  };

  RequestStatus = RequestStatus;

  constructor(
    private requestService: RequestService,
    private exportService: ExportService,
    private confirmationService: ConfirmationService
  ) {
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

  async exportCsv() {
    try {
      this.exportLoading = true;

      const batchSize = 1000;
      const queryParams = {
        ...TableUtils.parseParams(
          this.queryParams,
          this.activePage,
          this.activeLength,
          this.activeSort,
          this.activeSortDirection
        ),
        length: batchSize,
      };

      const columns = [
        'user.fullName',
        'numericId',
        'notable.fullName',
        'status',
        'price',
        'paymentStatus',
        'brokerTake',
        'stripeTake',
        'platformTake',
        'notableTake',
        'createdAt',
      ];
      const headers = [
        'Client name',
        'Order ID',
        'Notable Name',
        'Status',
        'Total Cost',
        'Payment Status',
        "Broker's Cut",
        "Stripe's Cut",
        "Neon Mango's Cut",
        "Notable's Cut",
        'Order date',
      ];
      await this.exportService.exportCsv<Request, RequestService>(
        this.requestService,
        { ...queryParams, start: 0 },
        'orders.csv',
        {
          headers,
          columns,
          ids: this.selection?.selected || [],
        }
      );
    } catch (error) {
      this.error = error;
    } finally {
      this.exportLoading = false;
    }
  }

  async refund() {
    const requestToRefund = this.selectedItems[0];
    this.confirmationService.confirm({
      message: `Are you sure you want to refund ${requestToRefund.for.name} for ${requestToRefund.price}?`,
      actionMessage: 'Refund',
      onSuccess: async () => {
        try {
          this.isLoading = true;
          this.error = null;
          await this.requestService.refund(requestToRefund._id);
          this.reloadData();
        } catch (error) {
          this.isLoading = false;
          this.error = error;
        }
      },
    });
  }
}
