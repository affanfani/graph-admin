import { Component, OnInit } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DataTableComponent } from 'src/app/shared/components/data-table.component';
import { SortColumnType } from 'src/app/shared/components/sort-by-column-name/sort-by-column-name.component';
import { StatusEntity } from 'src/app/shared/components/sort-by-status/sort-by-status.component';
import { GraphType, Request, RequestForType, RequestPaymentStatus, RequestStatus } from 'src/app/shared/models/request';
import { ExportService } from 'src/app/shared/services/export.service';
import { RequestService } from 'src/app/shared/services/request.service';
import { TableUtils } from 'src/app/shared/utils/table.utils';
import { AssetType } from '../../shared/models/asset';
import { ConfirmationService } from 'src/app/shared/services/confirmation.service';
import { animate, state, style, transition, trigger } from '@angular/animations';
import { OverlayPictureService } from 'src/app/shared/services/overlay-picture.service';
import { DeclineReportDialogComponent } from 'src/app/shared/components/decline-report-dialog/decline-report-dialog.component';
import * as JSZip from 'jszip';
import { saveAs } from 'file-saver';

@UntilDestroy()
@Component({
  selector: 'app-requests',
  templateUrl: './requests.component.html',
  styleUrls: ['./requests.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({ height: '0px', minHeight: '0' })),
      state('expanded', style({ height: '*' })),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ],
})
export class RequestsComponent extends DataTableComponent<Request> implements OnInit {
  exportLoading = false;
  downloadLoading = false;
  error: any;
  statusEntity = StatusEntity;
  sortColumnType = SortColumnType;
  displayedColumns = [
    'select',
    'orderId',
    'clientName',
    'notableName',
    'status',
    'totalCost',
    'paymentStatus',
    'hasFeedback',
    'orderDate',
    'preview',
  ];
  AssetType = AssetType;
  RequestForType = RequestForType;
  RequestPaymentStatus = RequestPaymentStatus;
  GraphType = GraphType;

  paymentStatusColors = {
    [RequestPaymentStatus.REFUNDED]: 'warn',
    [RequestPaymentStatus.PENDING]: 'basic',
    [RequestPaymentStatus.PAID]: 'success',
    [RequestPaymentStatus.EXPIRED]: 'expired',
    [RequestPaymentStatus.PARTIALLY_REFUNDED]: 'info',
    [RequestPaymentStatus.WAITING_FOR_QUEUE]: 'waiting-for-queue',
    [RequestPaymentStatus.ON_HOLD]: 'on-hold',
  };

  RequestStatus = RequestStatus;

  constructor(
    private requestService: RequestService,
    private exportService: ExportService,
    private confirmationService: ConfirmationService,
    private overlayPictureService: OverlayPictureService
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
        'user.email',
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
        'Client email',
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

  async downloadGraphs() {
    try {
      this.downloadLoading = true;
  
      const files: { blob: Blob; filename: string }[] = [];
  
      for (const item of this.selectedItems) {
        const videoUrl = item.graph?.videoUrl;
  
        if (videoUrl) {
          const response = await fetch(videoUrl);
          const blob = await response.blob();
          const filename = item.background?.name || 'video.mp4';
          files.push({ blob, filename });
        }
      }
  
      if (files.length === 1) {
        // Download single file directly
        const { blob, filename } = files[0];
        saveAs(blob, filename);
      } else if (files.length > 1) {
        // Zip and download
        const zip = new JSZip();
        for (const file of files) {
          zip.file(file.filename, file.blob);
        }
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        saveAs(zipBlob, 'videos.zip');
      } else {
        // No valid video files
        this.error = 'No downloadable video files found.';
      }
    } catch (error) {
      this.error = error;
    } finally {
      this.downloadLoading = false;
    }
  }

  async refund() {
    const requestToRefund = this.selectedItems[0] || this.expandedElement;
    this.confirmationService.confirm({
      message: `Are you sure you want to refund ${requestToRefund.for.name} for ${requestToRefund.price}?`,
      actionMessage: 'Refund',
      onSuccess: async () => {
        try {
          this.isLoading = true;
          this.error = null;
          await this.requestService.refund(requestToRefund._id);
          await this.reloadData();
          this.clearSelection();
          this.expandedRow = undefined;
          this.expandedElement = undefined;
        } catch (error) {
          this.isLoading = false;
          this.error = error;
        }
      },
    });
  }

  async declineReport() {
    const requestToDecline = this.selectedItems[0] || this.expandedElement;
    this.confirmationService.confirm({
      title: 'Enter decline reason',
      message: `This will be sent to the Notable.`,
      actionMessage: 'Send',
      dialogComponent: DeclineReportDialogComponent,
      onSuccess: async (resp: string) => {
        try {
          this.isLoading = true;
          this.error = null;
          await this.requestService.updateOne(requestToDecline._id, {
            status: RequestStatus.PENDING,
            reportDeclineDescription: resp,
          });
          await this.reloadData();
          this.clearSelection();
          this.expandedRow = undefined;
          this.expandedElement = undefined;
        } catch (error) {
          this.isLoading = false;
          this.error = error;
        }
      },
    });
  }

  setExpandedRow(row) {
    if (row._id === this.expandedRow._id) {
      this.expandedRow = undefined;
      this.expandedElement = undefined;
      return;
    }

    this.expandedRow = row;
  }

  openPictureOverlay(imageUrl: string) {
    this.overlayPictureService.openPictureOverlay(imageUrl);
  }
}
