import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DataReplicationService } from 'src/app/services/data-replication.service';
import { SwalToastService } from 'src/app/services/swal-toast.service';

@Component({
  selector: 'app-email',
  templateUrl: './email.component.html',
  styleUrls: ['./email.component.css']
})
export class EmailComponent implements OnInit{
  emailForm: FormGroup; flag; pkey: number = 0;
  selectedIndex: any;
  selection: any[];
  constructor(private fb: FormBuilder,
    private typemasterService: DataReplicationService, private swal: SwalToastService) { }

    ngOnInit(): void {
      this.emailForm = this.fb.group({
        id : [0],
        email : ['', [Validators.required]],
        password : ['', [Validators.required]],
        smtp : ['', [Validators.required]],
        poP3 : [''],
        backupSendTo : ['', [Validators.required]],
        smtpport : ['', [Validators.required]],
        poP3PORT : [''],
        recordLimit : ['', [Validators.required]],
        dataLimit : ['', [Validators.required]],
        status : [''],
      });
      this.loadData();
    }
    get fm() { return this.emailForm.controls };

    loadData() {
      this.typemasterService.getemaildata()
      .subscribe(response => {    
        if (response.status) {   console.log(response);  
          this.emailForm.controls.status.setValue(response.data[0].status);          
           this.emailForm.patchValue(response.data[0]);
          //  console.log(response); 
          //  console.log(response.data[0].recordLimit);
           this.emailForm.controls.poP3.setValue(response.data[0].poP3);
           this.emailForm.controls.recordLimit.setValue(response.data[0].recordLimit);
           this.emailForm.controls.dataLimit.setValue(response.data[0].dataLimit);
          // this.pkey = response.data.id;
        }   
      });
    }
  
    onSubmit(form: any) {
      this.typemasterService.addemail(form.value)
        .subscribe(data => {       
          if (data.message == "data added") {
            this.swal.success('Added successfully.');
            this.loadData();
          }
          else if (data.message == "updated") {
            this.swal.success('Data has been updated successfully.');
            this.loadData();
          }
          else if (data.message == "duplicate") {
            this.swal.info('Data already exist. Please enter new data');
            this.loadData();
          }
          else if (data.message == "not found") {
            this.swal.info('Data exist not exist');
            this.loadData();
          }
          else {
          }
        });
    }

    close() {
      this.emailForm.reset();
      this.emailForm.controls.reasonId.setValue(0);
      this.emailForm.controls.reasonType.setValue('');
  }
  clear() {
    this.emailForm.reset();
    this.emailForm.controls.reasonId.setValue(0);
    this.emailForm.controls.reasonType.setValue('');
  }
}
