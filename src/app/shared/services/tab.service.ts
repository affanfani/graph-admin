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
export class TabService {
  userEntity: string;
  user: Admin;

  constructor(private router: Router, private authService: AuthService, private viewAsService: ViewAsService) {
    this.user = this.authService.user;
    this.refreshActiveUserEntity();

    router.events.subscribe((s) => {
      this.user = this.authService.user;
      this.refreshActiveUserEntity();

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
      this.refreshActiveUserEntity();
    });
  }

  private refreshActiveUserEntity() {
    if (!this.user) {
      this.userEntity = '';
    } else if (this.router.url.includes(Constants.profilePage)) {
      this.userEntity = Constants.overviewTabs.notables;
    } else if (this.user.type === AdminType.SUPERADMIN) {
      if (this.router.url.includes(Constants.overviewPage)) {
        this.userEntity = RouterUtils.getUrlHash(this.router) || Constants.overviewTabs.concierges;
      } else {
        this.userEntity = RouterUtils.getUrlHash(this.router) || Constants.assetsTabs.backgrounds;
      }
    } else {
      this.userEntity = RouterUtils.getUrlHash(this.router) || Constants.overviewTabs.notables;
    }
    this.userEntity = StringUtils.removePlural(this.userEntity);
  }
}
