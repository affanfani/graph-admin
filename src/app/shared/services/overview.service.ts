import { Injectable } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { LINKS_OVERVIEW } from '../../admin/overview/overview.component';
import { AdminType } from '../models/user';
import { RouterUtils } from '../utils/router.utils';
import { StringUtils } from '../utils/string.utils';

@Injectable({
  providedIn: 'root',
})
export class OverviewService {
  activeLink = LINKS_OVERVIEW[0];
  adminTypeLowercase: AdminType;
  adminTypeUppercase: AdminType;

  constructor(private router: Router) {
    this.activeLink = RouterUtils.getUrlHash(this.router) || LINKS_OVERVIEW[0];
    this.updateAdminTypeFromUrlHash();

    router.events.subscribe((s) => {
      this.activeLink = RouterUtils.getUrlHash(this.router) || LINKS_OVERVIEW[0];
      this.updateAdminTypeFromUrlHash();

      // if needed, uncomment to scroll into view of the href # in the page
      // if (s instanceof NavigationEnd) {
      //   const tree = router.parseUrl(router.url);
      //   if (tree.fragment) {
      //     const element = document.querySelector('#' + tree.fragment);
      //     if (element) {
      //       element.scrollIntoView(true);
      //     }
      //   }
      // }
    });
  }

  updateAdminTypeFromUrlHash() {
    this.adminTypeLowercase = StringUtils.removePlural(this.activeLink) as AdminType;
    this.adminTypeUppercase = StringUtils.capitalizeFirstLetter(this.adminTypeLowercase) as AdminType;
  }
}
