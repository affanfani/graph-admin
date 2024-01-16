import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Upload, UploadData, UploadRequest, UploadResponse } from '../models/upload';
import { NotableAsset } from 'src/app/shared/models/notable';
import {
  AssetDataToUpload,
} from 'src/app/shared/components/background-upload-dialog/background-upload-dialog.component';

@Injectable({
  providedIn: 'root',
})
export class UploadService {
  constructor(private http: HttpClient) {
  }

  public async uploadFile(data: UploadRequest): Promise<UploadResponse> {
    const requestObj = { ...data, mimetype: data.file.type };
    delete requestObj.file;

    const uploadData = await this.http.post<UploadData>('uploads', requestObj).toPromise();
    const formData = new FormData();

    Object.entries(uploadData.upload.fields).forEach(([key, value]) => {
      formData.append(key, value);
    });
    formData.append('file', data.file);

    return firstValueFrom(this.http.post<UploadResponse>(uploadData.upload.url, formData));
  }

  public async uploadFileWithThumbnail(uploadFileData: UploadRequest, uploadThumbnailData: UploadRequest) {
    const [upload, thumbnailUpload] = await Promise.all([this.uploadFile(uploadFileData), this.uploadFile(uploadThumbnailData)]);
    return {
      upload,
      thumbnailUpload,
    };
  }

  public async uploadBackgroundVideoFilesFromObject(filesToUpload: AssetDataToUpload): Promise<NotableAsset> {
    let asset = { ...filesToUpload.asset };
    if (filesToUpload.mainVideo) {
      const mainVideoAssetDetails = await this.uploadMainVideo(filesToUpload.mainVideo);
      asset = {
        ...asset,
        ...mainVideoAssetDetails,
      };
    }
    if (filesToUpload.loopingVideo) {
      const loopingVideoAssetDetails = await this.uploadLoopingVideo(filesToUpload.mainVideo);
      asset = {
        ...asset,
        ...loopingVideoAssetDetails,
      };
    }
    if (filesToUpload.uploadedIntroVideo) {
      const introVideoAssetDetails = await this.uploadIntroVideo(filesToUpload.uploadedIntroVideo);
      asset = {
        ...asset,
        ...introVideoAssetDetails,
      };
    }
    if (filesToUpload.uploadedOutroVideo) {
      const outroVideoAssetDetails = await this.uploadOutroVideo(filesToUpload.uploadedOutroVideo);
      asset = {
        ...asset,
        ...outroVideoAssetDetails,
      };
    }
    if (filesToUpload.staticImage) {
      const staticImageAssetDetails = await this.uploadStaticImage(filesToUpload.staticImage);
      asset = {
        ...asset,
        ...staticImageAssetDetails,
      };
    }
    return asset;
  }

  public async getUploadByKey(key: string): Promise<Upload> {
    return this.http.get<Upload>('uploads/', { params: { key } }).toPromise();
  }

  private async uploadMainVideo({ uploadFileData, uploadThumbnailData, extraData }): Promise<Partial<NotableAsset>> {
    const { upload, thumbnailUpload } = await this.uploadFileWithThumbnail(uploadFileData, uploadThumbnailData);

    return {
      backgroundIntroKey: upload.key,
      backgroundIntroThumbnailKey: thumbnailUpload.key,
      ...extraData,
    };
  }

  private async uploadLoopingVideo({ uploadFileData, uploadThumbnailData, extraData }): Promise<Partial<NotableAsset>> {
    const { upload, thumbnailUpload } = await this.uploadFileWithThumbnail(uploadFileData, uploadThumbnailData);

    return {
      backgroundLoopKey: upload.key,
      backgroundLoopThumbnailKey: thumbnailUpload.key,
      ...extraData,
    };
  }

  private async uploadIntroVideo({ uploadFileData, uploadThumbnailData, extraData }): Promise<Partial<NotableAsset>> {
    const { upload, thumbnailUpload } = await this.uploadFileWithThumbnail(uploadFileData, uploadThumbnailData);

    return {
      backgroundIntroKey: upload.key,
      backgroundIntroThumbnailKey: thumbnailUpload.key,
      ...extraData,
    };
  }

  private async uploadOutroVideo({ uploadFileData, uploadThumbnailData, extraData }): Promise<Partial<NotableAsset>> {
    const { upload, thumbnailUpload } = await this.uploadFileWithThumbnail(uploadFileData, uploadThumbnailData);

    return {
      backgroundOutroKey: upload.key,
      backgroundOutroThumbnailKey: thumbnailUpload.key,
      ...extraData,
    };
  }

  private async uploadStaticImage({ uploadFileData, uploadThumbnailData, extraData }): Promise<Partial<NotableAsset>> {
    const { upload, thumbnailUpload } = await this.uploadFileWithThumbnail(uploadFileData, uploadThumbnailData);
    return {
      backgroundStaticImageKey: upload.key,
      backgroundStaticImageThumbnailKey: thumbnailUpload.key,
      ...extraData,
    };
  }
}
