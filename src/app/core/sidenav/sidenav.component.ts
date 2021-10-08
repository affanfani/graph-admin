import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  QueryList,
  ViewChildren,
} from '@angular/core';
import { MatMenu } from '@angular/material/menu';
import { Router } from '@angular/router';
import { AdminType } from 'src/app/shared/models/user';
import { AuthService } from 'src/app/shared/services/auth.service';

export interface MenuItem {
  title: string;
  link?: string;
  icon?: string;
  submenu?: { title: string; link: string }[];
  expanded?: boolean;
}

const superadminMenuItems = [
  {
    title: 'Dashboard',
    link: '/admin/dashboard',
    icon: 'dashboard',
  },
  {
    title: 'Admins',
    link: '/admin/admin-users',
    evaIcon: 'people-outline',
    icon: 'people',
  },
  {
    title: 'Users',
    link: '/admin/users',
    icon: 'people',
  },
  {
    title: 'Demos',
    icon: 'play_arrow',
    submenu: [
      {
        title: 'Demo table selection',
        link: '/admin/demos/selection',
      },
      {
        title: 'Demo ordering',
        link: '/admin/demos/ordering',
      },
    ],
  },
];

const contentAdminMenuItems = [
  {
    title: 'Dashboard',
    link: '/admin/dashboard',
    icon: 'dashboard',
  },
  {
    title: 'Users',
    link: '/admin/users',
    icon: 'people',
  },
  {
    title: 'Demos',
    icon: 'play_arrow',
    submenu: [
      {
        title: 'Demo table selection',
        link: '/admin/demos/selection',
      },
      {
        title: 'Demo ordering',
        link: '/admin/demos/ordering',
      },
    ],
  },
];

@Component({
  selector: 'app-sidenav',
  templateUrl: './sidenav.component.html',
  styleUrls: ['./sidenav.component.scss'],
})
export class SidenavComponent implements OnInit {
  @ViewChildren(MatMenu) menus: QueryList<MatMenu>;

  @Input() isMobile = false;
  @Input() isCondensed = false;

  @Output() menuToggle: EventEmitter<void> = new EventEmitter<void>();
  @Output() logout: EventEmitter<void> = new EventEmitter<void>();

  activeLink: string;
  isLoggingOut = false;

  menuItems: MenuItem[] = [];

  constructor(private router: Router, private cdr: ChangeDetectorRef, private auth: AuthService) {}

  ngOnInit() {
    this.urlChanged(this.router.url);

    switch (this.auth.user.type) {
      case AdminType.superadmin:
        this.menuItems = superadminMenuItems;
        break;
      case AdminType.content:
        this.menuItems = contentAdminMenuItems;
    }
  }

  get condensed() {
    return this.isMobile ? false : this.isCondensed;
  }

  urlChanged(url) {
    this.activeLink = url.split('?')[0];
    this.setExpanded();
    this.cdr.detectChanges();
  }

  setExpanded() {
    this.menuItems
      .filter((item) => item.submenu != null)
      .forEach((item) => {
        item.expanded = item.submenu.map((i) => i.link).includes(this.activeLink);
      });
  }

  async onLogout() {
    try {
      this.isLoggingOut = true;
      await this.auth.logout();
      this.logout.emit();
    } finally {
      this.isLoggingOut = false;
    }
  }

  itemClick(item: MenuItem) {
    if (item.submenu && !this.condensed) {
      item.expanded = !item.expanded;
    }
  }
}
