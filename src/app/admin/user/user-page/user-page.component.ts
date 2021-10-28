import { Component, Input, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FileDetails } from 'src/app/shared/components/upload/upload.component';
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
  fileDetails: FileDetails;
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
      this.user = await this.userService.getOne(userId);
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }

  async onSubmit() {
    const { firstName, lastName, email, type, status } = this.user;
    const user = { firstName, lastName, email, type, status };

    this.error = null;
    this.isLoading = true;
    try {
      let result = await this.userService.updateOne(this.user._id, user);

      // Upload new image if user selected an image
      if (this.fileDetails) {
        await this.uploadService.uploadFile({
          name: 'picture',
          scope: UploadScope.userProfile,
          owner: result._id,
          file: this.fileDetails.file,
          metadata: {
            filename: this.fileDetails.filename,
            height: this.fileDetails.height,
            width: this.fileDetails.width,
            size: this.fileDetails.size,
          },
        });
      }
      await this.toast.show('User updated');
      await this.router.navigate(['/admin/users']);
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }
}
