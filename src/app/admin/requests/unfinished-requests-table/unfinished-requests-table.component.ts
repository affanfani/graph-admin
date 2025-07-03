import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { DataTableComponent } from 'src/app/shared/components/data-table.component';
import { SortColumnType } from 'src/app/shared/components/sort-by-column-name/sort-by-column-name.component';
import { StatusEntity } from 'src/app/shared/components/sort-by-status/sort-by-status.component';
import { TempRequest, OrderFlowTab } from 'src/app/shared/models/request';
import { ExportService } from 'src/app/shared/services/export.service';
import { TempRequestService } from 'src/app/shared/services/temp-request.service';
import { TableUtils } from 'src/app/shared/utils/table.utils';
import { AssetType, AssetStatus } from '../../../shared/models/asset';
import { ConfirmationService } from 'src/app/shared/services/confirmation.service';
import { TableQueryParams } from 'src/app/shared/models/table-query-params';
import { trigger, state, style, transition, animate } from '@angular/animations';

@UntilDestroy()
@Component({
  selector: 'app-unfinished-requests-table',
  templateUrl: './unfinished-requests-table.component.html',
  styleUrls: ['./unfinished-requests-table.component.scss'],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({ height: '0px', minHeight: '0' })),
      state('expanded', style({ height: '*' })),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ],
})
export class UnfinishedRequestsTableComponent extends DataTableComponent<TempRequest> implements OnInit {
  exportLoading = false;
  error: any;
  statusEntity = StatusEntity;
  sortColumnType = SortColumnType;
  expandedElement: TempRequest | null;
  displayedColumns = [
    'orderId',
    'clientEmail',
    'notableName',
    'currentStep',
    'completedSteps',
    'createdAt',
  ];
  
  AssetType = AssetType;
  AssetStatus = AssetStatus;
  OrderFlowTab = OrderFlowTab;

  constructor(
    private tempRequestService: TempRequestService,
    private exportService: ExportService,
    private confirmationService: ConfirmationService,
    public router: Router
  ) {
    super(tempRequestService);
  }

  async ngOnInit() {
    super.ngOnInit();

    this.tempRequestService
      .dataChanged$()
      .pipe(untilDestroyed(this))
      .subscribe(() => {
        this.reloadData();
      });
  }

  async fetchData(params: TableQueryParams) {
    const tempData = await this.tempRequestService.getAll(params);
    return {
      data: tempData.data as any[],
      total: tempData.total
    };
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

      const tempData = await this.tempRequestService.getAll({ ...queryParams, start: 0 });
      
      // Map the data correctly for CSV export
      const csvData = tempData.data.map(item => {
        const userDisplayName = item.user?.fullName 
          ? `${item.user.fullName} (${item.user.email})`
          : item.user?.email || '';
          
        return {
          'Client Email': userDisplayName,
          'Order ID': item.numericId || 'Pending',
          'Notable Name': item.notable?.fullName || '',
          'Background': item.background?.name || '',
          'Brush Type': item.assets?.brushType || '',
          'Soundtrack': item.soundtrack?.name || '',
          'Current Step': this.getStepDisplayName(item.currentStep),
          'Completed Steps': `${this.getCompletedStepsCount(item.stepCompletion)}/5`,
          'Created Date': item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-US') : '',
        };
      });

      const filteredData = this.selection?.selected?.length 
        ? csvData.filter((_, index) => this.selection.selected.includes(tempData.data[index]._id))
        : csvData;

      this.exportService.generateCsv(
        filteredData,
        'unfinished-orders.csv',
        {
          headers: Object.keys(csvData[0] || {}),
          columns: Object.keys(csvData[0] || {})
        }
      );
    } catch (error) {
      this.error = error;
    } finally {
      this.exportLoading = false;
    }
  }

  getStepDisplayName(step: string): string {
    if (step === 'completed' || step === 'Completed') {
      return 'Submitted';
    }
    switch (step) {
      case 'Design':
      case OrderFlowTab.DESIGN:
        return 'Design';
      case 'Music':
      case OrderFlowTab.MUSIC:
        return 'Music';
      case 'Recipient':
      case OrderFlowTab.RECIPIENT:
        return 'Recipient';
      case 'Instructions':
      case OrderFlowTab.INSTRUCTIONS:
        return 'Instructions';
      case 'Review':
      case OrderFlowTab.REVIEW:
        return 'Review';
      case 'design':
        return 'Design';
      case 'music':
        return 'Music';
      case 'recipient':
        return 'Recipient';
      case 'instructions':
        return 'Instructions';
      case 'review':
        return 'Review';
      default:
        return step || 'Unknown';
    }
  }

  getCompletedStepsCount(stepCompletion: any): number {
    if (!stepCompletion) return 0;
    let count = 0;
    if (stepCompletion.isDesignStepComplete) count++;
    if (stepCompletion.isMusicStepComplete) count++;
    if (stepCompletion.isRecipientStepComplete) count++;
    if (stepCompletion.isInstructionsStepComplete) count++;
    if (stepCompletion.isReviewStepComplete) count++;
    return count;
  }

  getStepBadgeColor(step: string): string {
    switch (this.getStepDisplayName(step)) {
      case 'Design':
        return 'pending'; 
      case 'Music':
        return 'active'; 
      case 'Recipient':
        return 'inactive'; 
      case 'Instructions':
        return 'away'; 
      case 'Review':
        return 'delivered'; 
      default:
        return 'unknown'; 
    }
  }

  formatFriendlyDate(dateString: string): string {
    if (!dateString) return 'Unknown';
    
    const date = new Date(dateString);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
    const dateOnly = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    
    const timeFormat = date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
    
    if (dateOnly.getTime() === today.getTime()) {
      return `Today, ${timeFormat}`;
    } else if (dateOnly.getTime() === yesterday.getTime()) {
      return `Yesterday, ${timeFormat}`;
    } else {
      const dateFormat = date.toLocaleDateString('en-US', { 
        month: 'long', 
        day: 'numeric' 
      });
      return `${dateFormat}, ${timeFormat}`;
    }
  }

  async deleteUnfinishedRequest() {
    const requestToDelete = this.selectedItems[0] || this.expandedElement;
    this.confirmationService.confirm({
      title: 'Delete Unfinished Request',
      message: `Are you sure you want to delete this unfinished request?`,
      actionMessage: 'Delete',
      onSuccess: async () => {
        try {
          this.isLoading = true;
          this.error = null;
          await this.tempRequestService.deleteOne(requestToDelete._id);
          await this.reloadData();
          this.clearSelection();
          this.expandedElement = null;
        } catch (error) {
          this.error = error;
        } finally {
          this.isLoading = false;
        }
      },
    });
  }
}