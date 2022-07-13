import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { AuthService } from 'src/app/shared/services/auth.service';
import { ToastService } from 'src/app/shared/services/toast.service';

@UntilDestroy()
@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.scss'],
})
export class ResetPasswordComponent implements OnInit {
  password: string;
  samepassword: string;
  hidePassword: boolean = true;
  inputId: string;
  passwordId = 'password';
  samepasswordId = 'samepassword';

  isLoading: boolean;
  error: any;
  token: string;

  constructor(
    private authService: AuthService,
    private router: Router,
    // private recaptchaV3Service: ReCaptchaV3Service,
    private route: ActivatedRoute,
    private toastService: ToastService
  ) {}
  ngOnInit(): void {
    this.route.params.pipe(untilDestroyed(this)).subscribe(async (params) => {
      const paramsId = params.id;
      if (paramsId) {
        this.token = params.id;
      }
    });
  }

  public async setActiveInputId(id: string) {
    this.inputId = id;
  }

  async resetPassword() {
    if (this.isLoading) return;

    try {
      this.error = null;
      this.isLoading = true;
      await this.authService.changeAdminPassword(this.token, this.password);

      this.toastService.show('Your password has been successfully reset!');
      this.router.navigate(['/login']);
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }
}
