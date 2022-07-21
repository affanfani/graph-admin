import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { AuthService } from 'src/app/shared/services/auth.service';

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
  isLoading: boolean;
  error: any;
  token: string;

  constructor(private authService: AuthService, private router: Router, private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.route.params.pipe(untilDestroyed(this)).subscribe((params) => {
      if (params.id) {
        this.token = params.id;
      }
    });
  }

  async resetPassword() {
    if (this.isLoading) return;
    try {
      this.error = null;
      this.isLoading = true;

      if (this.password !== this.samepassword) {
        throw new Error('Passwords must match!');
      }

      /*
        Password validation
          - at least 8 characters
          - must contain at least 1 uppercase letter, 1 lowercase letter, and 1 number
          - can contain special characters

        Test regex: https://regexr.com/3bfsi
      */

      const regex = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[a-zA-Z]).{8,}$/;
      if (!regex.test(this.password)) {
        throw new Error(
          'Your password must be at least 8 characters long, must contain at least 1 uppercase letter, 1 lowercase letter, 1 number and it can contain special characters.'
        );
      }

      await this.authService.changeAdminPassword(this.token, this.password);
      this.router.navigate(['/success-password-reset']);
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }
}
