import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { Admin } from 'src/app/shared/models/admin';
import { AuthService } from 'src/app/shared/services/auth.service';
import { ErrorUtils } from 'src/app/shared/utils/error.utils';

@UntilDestroy()
@Component({
  selector: 'app-change-email',
  templateUrl: './change-email.component.html',
  styleUrls: ['./change-email.component.scss'],
})
export class ChangeEmailComponent implements OnInit {
  isLoading: boolean;
  error: any;
  token: string;
  adminWithEmailChange: Admin;

  constructor(private router: Router, private authService: AuthService, private route: ActivatedRoute) {}

  async ngOnInit() {
    this.route.params.pipe(untilDestroyed(this)).subscribe(async (params) => {
      if (params.id) {
        this.token = params.id;
        try {
          this.isLoading = true;
          this.adminWithEmailChange = await this.authService.getAdminWithEmailChange(this.token);
          if (this.adminWithEmailChange) {
            this.router.navigate(['/login']);
            return;
          }
          this.error = 'No admin found for email change!';
        } catch (error) {
          this.error = ErrorUtils.toString(error);
        } finally {
          this.isLoading = false;
        }
      }
    });
  }
}
