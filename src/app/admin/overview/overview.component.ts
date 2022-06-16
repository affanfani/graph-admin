import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { Router } from '@angular/router';
import { StringUtils } from '../../../app/shared/utils/string.utils';
import { RouterUtils } from '../../../app/shared/utils/router.utils';

export const LINKS_OVERVIEW = ['concierge', 'brokers', 'notables'];

@Component({
  selector: 'app-overview',
  templateUrl: './overview.component.html',
  styleUrls: ['./overview.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class OverviewComponent implements OnInit {
  displayedColumns = ['email', 'type', 'status', 'joinDate', 'actions'];
  links = [...LINKS_OVERVIEW];
  activeLink: string;
  searchEntityText: string;

  constructor(private router: Router) {
    router.events.subscribe(() => {
      this.updateSearchPlaceholder();
    });
  }

  ngOnInit(): void {
    this.activeLink = RouterUtils.getUrlHash(this.router) || this.links[0];
    this.updateSearchPlaceholder();
  }

  updateSearchPlaceholder() {
    this.searchEntityText = StringUtils.removePlural(RouterUtils.getUrlHash(this.router) || LINKS_OVERVIEW[0]);
  }
}
