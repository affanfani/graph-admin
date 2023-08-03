import { Component, OnInit } from '@angular/core';
import { HttpResultsScope } from 'src/app/shared/components/select-http-input/select-http-input.component';
import { AcceptedMimeTypes, FileDetails } from 'src/app/shared/components/upload/upload.component';
import { ConsumerHomepage } from 'src/app/shared/models/consumer-homepage';
import { UploadScope } from 'src/app/shared/models/upload';
import { ConsumerHomepageService } from 'src/app/shared/services/consumer-homepage.service';
import { ToastService } from 'src/app/shared/services/toast.service';
import { UploadService } from 'src/app/shared/services/upload.service';

@Component({
  selector: 'app-consumer-homepage',
  templateUrl: './consumer-homepage.component.html',
  styleUrls: ['./consumer-homepage.component.scss'],
})
export class ConsumerHomepageComponent implements OnInit {
  data: ConsumerHomepage;
  heroPictureFile: FileDetails;
  authenticPictureFile: FileDetails;
  HttpResultsScope = HttpResultsScope;

  imageMimetypes = AcceptedMimeTypes.imageAccepted;
  error: any;
  isLoading = false;

  constructor(
    private service: ConsumerHomepageService,
    private uploadService: UploadService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  async loadData() {
    try {
      this.error = null;
      this.isLoading = true;
      this.heroPictureFile = null;
      this.authenticPictureFile = null;
      this.data = await this.service.getHomepage();
      if (this.data?.heroUrl) {
        this.heroPictureFile = {
          dataUrl: this.data.heroUrl,
        };
      }
      if (this.data?.authenticUrl) {
        this.authenticPictureFile = {
          dataUrl: this.data.authenticUrl,
        };
      }
      this.data.featuredNotableIds = new Array(5).fill(undefined).map((_, i) => this.data.featuredNotableIds[i]);
      console.log(this.data);
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }

  handleChangeHeroPicture(event) {
    if (event && event.file != null) {
      this.heroPictureFile = event;
      return;
    }
    if (event && event.hasOwnProperty('filename') && event.filename == undefined) {
      this.heroPictureFile = null;
    }
  }

  handleChangeAuthenticPicture(event) {
    if (event && event.file != null) {
      this.authenticPictureFile = event;
      return;
    }
    if (event && event.hasOwnProperty('filename') && event.filename == undefined) {
      this.authenticPictureFile = null;
    }
  }

  async saveChanges() {
    try {
      this.error = null;
      this.isLoading = true;

      const changes: Partial<ConsumerHomepage> = {
        featuredNotableIds: [...this.data.featuredNotableIds].filter((v) => !!v),
        heroNotableId: this.data.heroNotableId,
      };

      if (this.heroPictureFile.dataUrl !== this.data.heroUrl) {
        const upload = await this.uploadService.uploadFile({
          scope: UploadScope.homepageHeroPicture,
          file: this.heroPictureFile.file,
          name: 'picture',
          metadata: {
            filename: this.heroPictureFile.filename,
            height: this.heroPictureFile.height,
            width: this.heroPictureFile.width,
            size: this.heroPictureFile.size,
          },
        });
        changes.heroKey = upload.key;
      }

      if (this.authenticPictureFile.dataUrl !== this.data.authenticUrl) {
        const upload = await this.uploadService.uploadFile({
          scope: UploadScope.homepageAuthenticPicture,
          file: this.authenticPictureFile.file,
          name: 'picture',
          metadata: {
            filename: this.authenticPictureFile.filename,
            height: this.authenticPictureFile.height,
            width: this.authenticPictureFile.width,
            size: this.authenticPictureFile.size,
          },
        });
        changes.authenticKey = upload.key;
      }

      await this.service.updateHomepage(changes);
      await this.loadData();
      this.toastService.showSuccess('Your changes have been saved!');
    } catch (error) {
      this.error = error;
    } finally {
      this.isLoading = false;
    }
  }
}
