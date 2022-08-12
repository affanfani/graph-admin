import { Injectable } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { AdminType, Admin } from '../models/admin';
import { Constants } from '../utils/constants';
import { RouterUtils } from '../utils/router.utils';
import { StringUtils } from '../utils/string.utils';
import { AuthService } from './auth.service';
import { ViewAsService } from './view-as.service';

@Injectable({
  providedIn: 'root',
})
export class OverviewService {
  activeLink: string;
  adminTypeLowercase: AdminType;
  adminTypeUppercase: AdminType;
  user: Admin;

  constructor(private router: Router, private authService: AuthService, private viewAsService: ViewAsService) {
    this.user = this.authService.user;
    this.activeLink = this.getActiveLink();
    this.updateAdminTypeFromUrlHash();

    router.events.subscribe((s) => {
      this.user = this.authService.user;
      this.activeLink = this.getActiveLink();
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

    viewAsService.dataChanged$().subscribe(() => {
      this.user = this.authService.user;
      this.activeLink = this.getActiveLink();
    });
  }

  private getActiveLink() {
    if (!this.user) {
      return '';
    }
    if (this.router.url.includes('profile')) {
      return Constants.overviewTabs.notables;
    }
    if (this.user.type === AdminType.SUPERADMIN) {
      return RouterUtils.getUrlHash(this.router) || Constants.overviewTabs.concierge;
    }
    return RouterUtils.getUrlHash(this.router) || Constants.overviewTabs.notables;
  }

  private updateAdminTypeFromUrlHash() {
    this.adminTypeLowercase = StringUtils.removePlural(this.activeLink) as AdminType;
    this.adminTypeUppercase = StringUtils.capitalizeFirstLetter(this.adminTypeLowercase) as AdminType;
  }
}
