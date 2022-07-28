import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { AuthService } from 'src/app/shared/services/auth.service';
import { CustomValidators } from 'src/app/shared/utils/custom-validators';

@UntilDestroy()
@Component({
  selector: 'app-join-business',
  templateUrl: './join-business.component.html',
  styleUrls: ['./join-business.component.scss'],
})
export class JoinBusinessComponent implements OnInit {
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

  async setPassword() {
    if (this.isLoading) return;
    try {
      this.error = null;
      this.isLoading = true;

      if (this.password !== this.samepassword) {
        throw new Error('Passwords must match!');
      }

      if (!CustomValidators.isPasswordValid(this.password)) {
        throw new Error(
          'Your password must be at least 8 characters long, must contain at least 1 uppercase letter, 1 lowercase letter, 1 number and 1 special character.'
        );
      }

      await this.authService.joinBusiness(this.token, this.password);
      this.router.navigate(['/login']);
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }
}
