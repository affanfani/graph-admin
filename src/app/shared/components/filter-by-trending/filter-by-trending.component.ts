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

  constructor() {
    // No dependencies needed for frontend filtering
  }

  ngOnChanges(changes: SimpleChanges): void {
    // No query params needed for frontend filtering
  }

  async filterByTrending(trending: string | '') {
    if (this.activeTrendingFilter === trending) {
      trending = null;
    }
    
    // Update local state for visual feedback
    this.activeTrendingFilter = trending;
    
    // Emit an event to the parent component for frontend filtering
    this.trendingFilterChanged.emit(trending);
  }
} 