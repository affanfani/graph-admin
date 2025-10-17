import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Upload, UploadData, UploadRequest, UploadResponse } from '../models/upload';
@Injectable({
  providedIn: 'root',
})
export class UploadService {
  constructor(private http: HttpClient) {}

  public async uploadFile(data: UploadRequest): Promise<UploadResponse> {
    const requestObj = { ...data, mimetype: data.file.type };
    delete requestObj.file;

    const uploadData = await this.http.post<UploadData>('uploads', requestObj).toPromise();
    const formData = new FormData();

    console.log('🔍 Frontend Upload Debug - Upload Data:', {
      url: uploadData.upload.url,
      fields: uploadData.upload.fields,
      file: {
        name: data.file.name,
        type: data.file.type,
        size: data.file.size
      }
    });

    Object.entries(uploadData.upload.fields).forEach(([key, value]) => {
      formData.append(key, value);
    });
    formData.append('file', data.file);

    console.log('🔍 Frontend Upload Debug - FormData entries:');
    // Note: FormData.entries() is not available in TypeScript, so we'll log the fields we know about
    console.log('  Fields from uploadData:', Object.keys(uploadData.upload.fields));
    console.log('  File added to FormData');

    return firstValueFrom(this.http.post<UploadResponse>(uploadData.upload.url, formData));
  }

  public async getUploadByKey(key: string): Promise<Upload> {
    return this.http.get<Upload>('uploads', { params: { key } }).toPromise();
  }
}
