import { Component, Input, OnChanges, SimpleChanges, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-filter-by-trending',
  templateUrl: './filter-by-trending.component.html',
  styleUrls: ['./filter-by-trending.component.scss'],
})
export class FilterByTrendingComponent implements OnChanges {
  @Input() columnName: string;
  @Input() columnDisplayName: string;
  @Output() trendingFilterChanged = new EventEmitter<string | null>();

  activeTrendingFilter = '';

  constructor() {}

  ngOnChanges(changes: SimpleChanges): void {
    // No query params needed for simple filtering
  }

  filterByTrending(isTrending: string | '') {
    if (this.activeTrendingFilter === isTrending) {
      isTrending = null;
    }
    
    this.activeTrendingFilter = isTrending;
    this.trendingFilterChanged.emit(isTrending);
  }
} 