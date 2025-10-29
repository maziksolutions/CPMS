import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { DomSanitizer } from '@angular/platform-browser';
import * as moment from 'moment';
import { Subscription } from 'rxjs';
import { viewerType } from 'ngx-doc-viewer';
import { Router } from '@angular/router';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { Keys } from 'src/app/Pages/Shared/localKeys';

declare let $:any;

@Component({
  selector: 'app-doc-viewer',
  templateUrl: './doc-viewer.component.html',
  styleUrls: ['./doc-viewer.component.css']
})
export class DocViewerComponent implements OnInit {
  @ViewChild('iframeRef', { static: false }) iframeRef: ElementRef;
  // private checkIFrameSubscription: Subscription = null;
 viewer: viewerType = 'google';
  timeIntervalFrame;
  extension:string;
  docurl:any;
  pdfurl:any;
    constructor(
    public config: DynamicDialogConfig,
    public ref: DynamicDialogRef,
    private sanitizer: DomSanitizer,
    private router: Router,
    private swal: SwalToastService,
  ) {}

  ngOnInit() {

    const userSession = localStorage.getItem(Keys.token);
    if (userSession == null || userSession == '' || userSession == undefined) {
      this.swal.infoPopUp("Your session has expired. please log in again to continue")
      this.router.navigateByUrl('/login');
    }

    const filePath = this.config.data.filepath;
    const extensions = filePath.split('.');
    const ext = extensions[extensions.length - 1].toString().toLowerCase();
    if (
      ext === 'pdf' ||
      ext === 'png' ||
      ext === 'jpg' ||
      ext === 'jpeg' ||
      this.endsWithNumber(filePath)
    ) {
      this.extension = 'pdf';
      this.viewer = 'url';
      this.pdfurl = filePath + '#toolbar=0&navpanes=1';
    }

    this.generateUrl();
    this.isDocLoaded();
  }
  endsWithNumber( str: string ): boolean {
    var isNumber=!isNaN(Number(str.trim().slice(-1)));
    return isNumber;
}

  isDocLoaded() {
    this.timeIntervalFrame = setInterval(() => {
      const el = document.getElementById('iframe-doc-viewer') as HTMLIFrameElement;
      if (el) {
        clearInterval(this.timeIntervalFrame);
        const progressBar = document.getElementById('progressBar');
        if (progressBar) progressBar.style.display = 'none';
      }
    }, 1000);
  }


generateUrl(){
  this.docurl=this.sanitizer.bypassSecurityTrustResourceUrl('https://view.officeapps.live.com/op/embed.aspx?src=' + this.config.data.filepath + '?timestamp=' + Math.floor(Math.random() * 100000) + '&embedded=true#toolbar=0&navpanes=0&scrollbar=0' + '&#view=Fit');
//  this.docurl=this.sanitizer.bypassSecurityTrustResourceUrl('https://docs.google.com/gview?url=' + this.data.filepath + '?timestamp=' + Math.floor(Math.random() * 100000) + '&embedded=true#toolbar=0&navpanes=0&scrollbar=0' + '&#view=Fit');
}

  onfileLoad() {
    const progressBar = document.getElementById('progressBar');
    if (progressBar) progressBar.style.display = 'none';
  }

downloadFile(filePath: string) {
  // Extract filename from URL or path
  const filenameWithExt =
    filePath.split(/[/\\]/).pop() || 'Document_' + moment().format('DDMMYYHHmmss');

  const safeFilename = filenameWithExt.replace(/[^\w.\-()\s]/gi, '');

  // Fetch file as Blob before saving
  fetch(filePath)
    .then(response => {
      if (!response.ok) {
        throw new Error(`Failed to fetch file: ${response.statusText}`);
      }
      return response.blob();
    })
    .then(blob => {
      import('file-saver').then(({ saveAs }) => {
        saveAs(blob, safeFilename);
      });
    })
    .catch(err => {
      console.error('Download error:', err);
    });
}



   close(): void {
    this.ref.close();
  }

}

