import { AfterViewInit, Component, OnInit } from '@angular/core';
import { environment } from 'src/environments/environment';
import { Constants } from 'src/app/shared/utils/constants';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';
import { BreakpointObserver, BreakpointState } from '@angular/cdk/layout';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit, AfterViewInit {
  isOnAdmin: boolean;
  isMobile: boolean;
  condensed: boolean = false;

  constructor(private router: Router, private breakpointObserver: BreakpointObserver) {}

  ngOnInit() {
    document.title = environment.production ? Constants.appName : `${Constants.appName} - ${environment.name}`;
  }

  ngAfterViewInit(): void {
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe((event) => {
      this.isOnAdmin = (event as NavigationEnd).urlAfterRedirects.startsWith('/admin');
      if (this.isOnAdmin) {
        // use set timeout to handle the menu after change detection runs
        // and ngIf resolves the menuDrawer reference
        // setTimeout(() => this.handleMenu(), 0);
      }
    });

    this.breakpointObserver.observe(['(max-width: 959px)']).subscribe((state: BreakpointState) => {
      setTimeout(() => {
        this.isMobile = state.matches;
        if (this.isOnAdmin) {
          this.handleMenu();
        }
      });
    });
  }

  handleMenu() {
    if (this.isMobile) {
      // this.menuDrawer.close();
    } else {
      // this.menuDrawer.open();
    }
  }

  async toggleSidenav() {
    if (this.isMobile) {
      // await this.menuDrawer.toggle();
    } else {
      this.condensed = !this.condensed;
    }
  }
}
