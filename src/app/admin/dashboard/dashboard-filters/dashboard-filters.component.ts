import { Component, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'app-dashboard-filters',
  templateUrl: './dashboard-filters.component.html',
  styleUrls: ['./dashboard-filters.component.scss'],
})
export class DashboardFiltersComponent {
  types = [
    { label: 'Normal', value: 'normal' },
    { label: 'Pro', value: 'pro' },
    { label: 'Admin', value: 'admin' },
  ];

  labelFunctionUser = (item: any) => {
    return `${item.firstName} ${item.lastName} (${item.email})`;
  };
}
