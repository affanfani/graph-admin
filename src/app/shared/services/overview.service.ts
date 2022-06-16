import { AfterViewInit, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { LINKS_OVERVIEW } from 'src/app/admin/overview/overview.component';
import { RouterUtils } from '../utils/router.utils';
import { StringUtils } from '../utils/string.utils';

@Injectable({
  providedIn: 'root',
})
export class OverviewService {
  activeLink = LINKS_OVERVIEW[0];
  searchEntityText: string;

  constructor(private router: Router) {
    this.activeLink = RouterUtils.getUrlHash(this.router) || LINKS_OVERVIEW[0];
    this.updateSearchPlaceholder();

    router.events.subscribe(() => {
      this.updateSearchPlaceholder();
    });
  }

  updateSearchPlaceholder() {
    this.searchEntityText = StringUtils.removePlural(RouterUtils.getUrlHash(this.router) || LINKS_OVERVIEW[0]);
  }
}
