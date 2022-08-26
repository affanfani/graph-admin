import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { FileDetails } from '../upload/upload.component';

@Component({
  selector: 'app-upload-video',
  templateUrl: './upload-video.component.html',
  styleUrls: ['./upload-video.component.scss'],
})
export class UploadVideoComponent implements OnInit {
  @Output() changeFiles: EventEmitter<FileDetails[]> = new EventEmitter();

  constructor() {}

  ngOnInit(): void {}
}
