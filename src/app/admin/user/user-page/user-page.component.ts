import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UploadScope } from 'src/app/shared/models/upload';
import { User, UserStatus, UserType } from 'src/app/shared/models/user';
import { ToastService } from 'src/app/shared/services/toast.service';
import { UploadService } from 'src/app/shared/services/upload.service';
import { UserService } from 'src/app/shared/services/user.service';

@Component({
  selector: 'app-user-page',
  templateUrl: './user-page.component.html',
  styleUrls: ['./user-page.component.scss'],
})
export class UserPageComponent implements OnInit {
  user: User = {
    email: '',
    status: UserStatus.active,
    type: UserType.customer,
    firstName: '',
    lastName: '',
  };

  userStatuses = Object.values(UserStatus).map((item) => ({ label: item, value: item }));
  file: File;

  mode: 'add' | 'edit' = 'edit';
  isLoading = false;
  error: any;

  constructor(
    private userService: UserService,
    private uploadService: UploadService,
    private route: ActivatedRoute,
    private router: Router,
    private toast: ToastService
  ) {}

  async ngOnInit() {
    try {
      this.isLoading = true;
      const userId = this.route.snapshot.paramMap.get('id');
      if (userId === 'add') {
        this.mode = 'add';
      } else {
        this.user = await this.userService.getOne(userId);
      }
    } catch (e) {
      this.error = e;
    } finally {
      this.isLoading = false;
    }
  }

  async onSubmit() {
    const user = this.user;
    this.error = null;
    this.isLoading = true;
    try {
      let result: User;
      switch (this.mode) {
        case 'edit':
          result = await this.userService.updateOne(this.user._id, user);
          break;
        case 'add':
          result = await this.userService.addOne(user);
          break;
      }

      // Upload new image if user selected an image
      if (this.file) {
        await this.uploadService.uploadFile({
          name: 'picture',
          scope: UploadScope.userProfile,
          owner: result._id,
          file: this.file,
        });
      }

      switch (this.mode) {
        case 'edit':
          await this.toast.show('User updated');
          break;
        case 'add':
          await this.toast.show('User created');
          break;
      }

      await this.router.navigate(['/admin/users']);
    } catch (e) {
      this.error = e;
    } finally {
      this.isLoading = false;
    }
  }
}
