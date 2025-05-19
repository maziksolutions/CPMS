import { Component } from '@angular/core';
import { DynamicDialogRef } from 'primeng/dynamicdialog';

@Component({
    selector: 'app-footer',
    template: `
   <div class="flex w-full justify-content-end mt-3">
            <p-button type="button" label="Cancel" icon="pi pi-times" 
            (click)="closeDialog({ buttonType: 'Cancel', summary: 'No Product Selected' })"></p-button>
        </div>
  `
})
export class FooterComponent {
    constructor(private ref: DynamicDialogRef) { }

    closeDialog(data) {
        this.ref.close(data);
    }
}