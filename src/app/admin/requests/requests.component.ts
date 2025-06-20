import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DataTableComponent } from 'src/app/shared/components/data-table.component';
import { SortColumnType } from 'src/app/shared/components/sort-by-column-name/sort-by-column-name.component';
import { StatusEntity } from 'src/app/shared/components/sort-by-status/sort-by-status.component';
import { GraphType, OrderFlowTab, OrderFormMode, Request, RequestForType, RequestPaymentStatus, RequestStatus, TempRequest } from 'src/app/shared/models/request';
import { ExportService } from 'src/app/shared/services/export.service';
import { RequestService } from 'src/app/shared/services/request.service';
import { TempRequestService } from 'src/app/shared/services/temp-request.service';
import { TableUtils } from 'src/app/shared/utils/table.utils';
import { AssetType } from '../../shared/models/asset';
import { ConfirmationService } from 'src/app/shared/services/confirmation.service';
import { animate, state, style, transition, trigger } from '@angular/animations';
import { OverlayPictureService } from 'src/app/shared/services/overlay-picture.service';
import { DeclineReportDialogComponent } from 'src/app/shared/components/decline-report-dialog/decline-report-dialog.component';
import * as JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { AddOrEditRequestService } from 'src/app/shared/services/add-or-edit-request.service';
import { NotableService } from 'src/app/shared/services/notable.service';
import { ErrorUtils } from 'src/app/shared/utils/error.utils';
import { BrushDefinition, Constants } from 'src/app/shared/utils/constants';
import { StringUtils } from 'src/app/shared/utils/string.utils';
import { TableQueryParams } from 'src/app/shared/models/table-query-params';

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
  
  // Tab configuration
  tabs = [Constants.requestTabs.finished, Constants.requestTabs.unfinished];
  activeTab = Constants.requestTabs.finished;
  
  AssetType = AssetType;
  RequestForType = RequestForType;
  RequestPaymentStatus = RequestPaymentStatus;
  GraphType = GraphType;
  isEditLoading = false;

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
    private tempRequestService: TempRequestService,
    private exportService: ExportService,
    private confirmationService: ConfirmationService,
    private overlayPictureService: OverlayPictureService,
    public router: Router, private addOrEditRequestService: AddOrEditRequestService, private notableService: NotableService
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

    this.tempRequestService
      .dataChanged$()
      .pipe(untilDestroyed(this))
      .subscribe(() => {
        if (this.activeTab === Constants.requestTabs.unfinished) {
          this.loadTabData();
        }
      });
  }

  changeTab(tab: string) {
    this.activeTab = tab;
    
    this.clearSelection();
    
    this.expandedElement = undefined;
    this.expandedRow = undefined;
    
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        start: 0,
        length: this.activeLength
      },
      replaceUrl: true,
    }).then(() => {
      this.loadTabData();
    });
  }

  isActiveTab(tab: string): boolean {
    return this.activeTab === tab;
  }

  private async loadTabData() {
    if (this.activeTab === Constants.requestTabs.finished) {
      this.reloadData();
    } else {
      try {
        this.isLoading = true;
        const queryParams = TableUtils.parseParams(
          this.queryParams,
          this.activePage,
          this.activeLength,
          this.activeSort,
          this.activeSortDirection
        );
        
        const tempRequestsData = await this.tempRequestService.getAll(queryParams);
        this.data = tempRequestsData.data as any[];
        this.dataLength = tempRequestsData.total;
        this.setMasterToggleState();
      } catch (error) {
        this.error = error;
      } finally {
        this.isLoading = false;
      }
    }
  }

  async fetchData(params: TableQueryParams) {
    if (this.activeTab === Constants.requestTabs.finished) {
      return this.requestService.getAll(params);
    } else {
      const tempData = await this.tempRequestService.getAll(params);
      return {
        data: tempData.data as any[],
        total: tempData.total
      };
    }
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

      if (this.activeTab === Constants.requestTabs.finished) {
        await this.exportService.exportCsv<Request, RequestService>(
          this.requestService,
          { ...queryParams, start: 0 },
          'finished-orders.csv',
          {
            headers,
            columns,
            ids: this.selection?.selected || [],
          }
        );
      } else {
        
        const tempData = await this.tempRequestService.getAll({ ...queryParams, start: 0 });
        const csvData = tempData.data.map(item => {
          return columns.reduce((obj, column) => {
            const keys = column.split('.');
            let value = item;
            for (const key of keys) {
              value = value?.[key];
            }
            obj[column] = value || '';
            return obj;
          }, {});
        });

        const filteredData = this.selection?.selected?.length 
          ? csvData.filter((item: any) => this.selection.selected.includes(item._id))
          : csvData;

        this.exportService.generateCsv(
          filteredData,
          'unfinished-orders.csv',
          {
            headers,
            columns,
          }
        );
      }
    } catch (error) {
      this.error = error;
    } finally {
      this.exportLoading = false;
    }
  }

  async regenerateOrder() {
    const requestToRegenerate = this.selectedItems[0] || this.expandedElement;
    this.confirmationService.confirm({
      title: `Regenerate order for $0?`,
      message: `Are you sure you want to regenerate the order ${requestToRegenerate.numericId} for $0? After completing all the steps, this order will be hidden from user orders.`,
      actionMessage: 'Regenerate',
      onSuccess: async () => {
        try {
          this.isLoading = true;
          this.error = null;

          this.addOrEditRequestService.resetForm();

          const brush: BrushDefinition = Constants.brushes.find(
            (brush) => brush.name === requestToRegenerate.assets.brushType
          );

          const selectedNotable = await this.notableService.getOne(requestToRegenerate.notable._id);
          this.addOrEditRequestService.updateForm({
            isDesignStepComplete: true,
            isMusicStepComplete: true,
            isRecipientStepComplete: true,
            isInstructionsStepComplete: true,
            isReviewStepComplete: true,
            currentStep: OrderFlowTab.DESIGN,
            requestGraphForPerson: requestToRegenerate.for.type,
            requestGraphForFirstName: requestToRegenerate.for.name,
            requestGraphForToPronoun: requestToRegenerate.for.pronoun,
            requestGraphFromFirstName: requestToRegenerate.from?.name,
            requestGraphFromToPronoun: requestToRegenerate.from?.pronoun,
            requestGraphInstructions: requestToRegenerate.instructions,
            requestGraphIsPublicGraph: !requestToRegenerate.isPrivate,
            requestGraphFormErrors: undefined,
            setupGraphFormBackground: requestToRegenerate.background,
            setupGraphFormBrushTexture: brush,
            setupGraphFormSoundtrack: requestToRegenerate.soundtrack,
            setupGraphFormSoundtrackTab: undefined,
            graphType: requestToRegenerate.graphType,
            isGift: requestToRegenerate.isGift,
            giftEmail: requestToRegenerate.giftEmail,
            createdAt: requestToRegenerate.createdAt,
            orderId: requestToRegenerate._id,
            notable: selectedNotable,
            notableId: selectedNotable._id,
            numericId: requestToRegenerate.numericId,
            userEmail: requestToRegenerate.user.email,
            mode: OrderFormMode.REGENERATE,
          });
          await this.router.navigate(['/admin/orders/add-or-edit']);
        } catch (error) {
          this.error = error;
        } finally {
          this.isLoading = false;
        }
      },
    });
  }

  async edit() {
    try {
      this.isLoading = true;
      this.addOrEditRequestService.resetForm();
      const requestToEdit = this.selectedItems[0] || this.expandedElement;
      const brush: BrushDefinition = Constants.brushes.find((brush) => brush.name === requestToEdit.assets.brushType);
      console.log('requestToEdit', requestToEdit);
      const selectedNotable = await this.notableService.getOne(requestToEdit.notable._id);
      this.addOrEditRequestService.updateForm({
        isDesignStepComplete: true,
        isMusicStepComplete: true,
        isRecipientStepComplete: true,
        isInstructionsStepComplete: true,
        isReviewStepComplete: true,
        currentStep: OrderFlowTab.DESIGN,
        requestGraphForPerson: requestToEdit.for.type,
        requestGraphForFirstName: requestToEdit.for.name,
        requestGraphForToPronoun: requestToEdit.for.pronoun,
        requestGraphFromFirstName: requestToEdit.from?.name,
        requestGraphFromToPronoun: requestToEdit.from?.pronoun,
        requestGraphInstructions: requestToEdit.instructions,
        requestGraphIsPublicGraph: !requestToEdit.isPrivate,
        requestGraphFormErrors: undefined,
        setupGraphFormBackground: requestToEdit.background,
        setupGraphFormBrushTexture: brush,
        setupGraphFormSoundtrack: requestToEdit.soundtrack,
        setupGraphFormSoundtrackTab: undefined,
        setupGraphFormDataErrors: undefined,
        graphType: requestToEdit.graphType,
        hasUnsavedChanges: true,
        hasAcceptedTerms: true,
        isGift: requestToEdit.isGift,
        giftEmail: requestToEdit.giftEmail,
        createdAt: requestToEdit.createdAt,
        coupon: requestToEdit.coupon,
        orderId: requestToEdit._id,
        notable: selectedNotable,
        notableId: selectedNotable._id,
        numericId: requestToEdit.numericId,
        userEmail: requestToEdit.user.email,
        mode: OrderFormMode.EDIT,
      });
      await this.router.navigate(['/admin/orders/add-or-edit']);
    } catch (error) {
      this.error = ErrorUtils.toString(error);
    } finally {
      this.isLoading = false;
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
        const { blob, filename } = files[0];
        saveAs(blob, filename);
      } else if (files.length > 1) {
        const zip = new JSZip();
        for (const file of files) {
          zip.file(file.filename, file.blob);
        }
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        saveAs(zipBlob, 'videos.zip');
      } else {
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
          this.error = error;
        }
        finally{
          this.isLoading = false;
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

  setExexpandedElementpandedRow(row) {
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

  async createOrder() {
    // if (this.addOrEditRequestService.orderForm.mode === 'edit') {
      this.addOrEditRequestService.resetForm();
    // }
    await this.router.navigate(['/admin/orders/add-or-edit']);
  }
}
