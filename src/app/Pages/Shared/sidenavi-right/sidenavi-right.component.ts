import { ChangeDetectorRef, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, Subscription } from 'rxjs';
import { AuthStatusService } from 'src/app/services/guards/auth-status.service';
import { RequisitionService } from 'src/app/services/requisition.service';
import { SideNavService } from 'src/app/services/sidenavi-service';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { VendorService } from 'src/app/services/vendor.service';
import { environment } from 'src/environments/environment';
import { TableModule } from 'primeng/table';

export interface CommentData {
  commentId: number;
  commentType: any;
  commentData: string;
};

@Component({
  selector: 'app-sidenavi-right',
  templateUrl: './sidenavi-right.component.html',
  styleUrls: ['./sidenavi-right.component.css']
})
export class SidenaviRightComponent implements OnInit, OnDestroy {
  commentsForm: FormGroup; flag; pkey: number = 0;
  comments: any[] = [];
  commentType: string;
  getCommentType: string;

  isActive = false; notifications: any;
  componentName: string;
  userApproverStatus = false; vendorId: any;

  selectedComment: any = null;
  targetLoc: string; vendorInfoStatus: string;
  private subscription: Subscription;
  private destroy$ = new Subject<void>();
  vendorApprovals: any;
  userId: any;
  isUserRight: boolean;
  showApprovalButton: boolean = false;
  finalApprovalDetails: any[] = [];
  isFirstApprovalPending: boolean;
  isSecondApprovalPending: boolean;
  isThirdApprovalPending: boolean;
  approverStatus: boolean;

  constructor(private fb: FormBuilder, private sidenavService: SideNavService, private reqService: RequisitionService, private swal: SwalToastService,
    private activatedRoute: ActivatedRoute, private router: Router, private userManagementService: UserManagementService
    , private vendorService: VendorService, private authService: AuthStatusService, private cdr: ChangeDetectorRef) { }

  get fm() { return this.commentsForm.controls }

  ngOnInit(): void {
    
    this.targetLoc = environment.location;
    this.userId = this.authService.userId();
    this.commentsForm = this.fb.group({
      commentId: 0,
      commentType: ['', Validators.required],
      commentData: ['', Validators.required]
    });

    this.isActive = this.sidenavService.getActiveComponent();

    this.sidenavService.getVendorInfoId().subscribe(res => {

      this.vendorId = res
      if (this.vendorId) {
        this.loadApprovalData(this.vendorId)
        this.loadApprovalDetails(this.vendorId)
      }
    })

    this.subscription = this.sidenavService.getVendorInfoStatus().subscribe((value) => {
      this.vendorInfoStatus = value;
    });

    this.subscription = this.sidenavService.getApproverStatus().subscribe((value) => {
      this.approverStatus = value
    })

    if (this.targetLoc === 'Vessel') {
      this.commentType = 'internal'
      this.commentsForm.patchValue({ commentType: 'internal' })
    } else if (this.targetLoc === 'Office') {
      this.commentType = 'generic'
      this.commentsForm.patchValue({ commentType: 'generic' })
    }

    this.loadData(0, this.commentType);
    if (this.vendorId) {
      this.loadNotification(this.vendorId);
    }

    this.sidenavService.getFinalApproverStatus().subscribe(res => {
      if (this.vendorId)
        this.loadNotification(this.vendorId)
    })

    this.subscription = this.sidenavService.getComponentName().subscribe((value) => {
      this.componentName = value
    })
  }

  ngOnDestroy(): void {

    if (!this.destroy$.isStopped) {
      this.destroy$.next();
      this.destroy$.complete();
    }
    this.sidenavService.destroySidenav();
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  loadApprovalData(id) {
    this.vendorService.GetVendorApprovalById(id).subscribe(res => {
      this.vendorApprovals = res.data
    })
  }
  loadApprovalDetails(id) {
    this.vendorService.GetFinalApprovalDetailsByVendorId(id).subscribe(res => {
      if (res.status === true) {
        this.finalApprovalDetails = res.data
      }
    })
  }

  loadNotification(id: number) {
    this.vendorService.getNotificationsByUserId('Purchase', id).subscribe(res => {
      
      if (res.status === true) {
        this.notifications = res.data;
        const isFirstApprover = this.vendorApprovals.firstApprover === this.userId;
        const isSecondApprover = this.vendorApprovals.secondApprover === this.userId;
        const isThirdApprover = this.vendorApprovals.thirdApprover === this.userId;

        if (this.finalApprovalDetails.length === 0){
          this.isFirstApprovalPending = isFirstApprover;
          this.isSecondApprovalPending = isSecondApprover;
          this.isThirdApprovalPending = isThirdApprover;
        }else{
          const userApprovalDetails = this.finalApprovalDetails.filter(i => i.userId === parseInt(this.userId));
        
          this.isFirstApprovalPending = isFirstApprover && !userApprovalDetails.some(i => i.isFirstApprovalApproved);
          this.isSecondApprovalPending = isSecondApprover && !userApprovalDetails.some(i => i.isSecondApprovalApproved);
          this.isThirdApprovalPending = isThirdApprover && !userApprovalDetails.some(i => i.isThirdApprovalApproved);
        }

        this.showApprovalButton = this.isFirstApprovalPending || this.isSecondApprovalPending || this.isThirdApprovalPending;

        if (this.notifications[0].isTakeCompleted) {
          this.userApproverStatus = true
        }

        this.cdr.detectChanges();
      }
    })
  }

  onSubmit(form: any) {

    if (form.value.commentId == null) {
      form.value.commentId = 0;
    }
    if (this.commentsForm.valid) {

      this.reqService.addComments(form.value)
        .subscribe(data => {

          if (data.message == "data added") {
            this.swal.success('Added successfully.');
            this.clear();
            this.comments = [];
            this.loadData(0);
          }
          else if (data.message == "updated") {
            this.swal.success('Data has been updated successfully.');
            this.clear();
            this.comments = [];
            this.loadData(0);
          }
          else if (data.message == "duplicate") {
            this.swal.info('Data already exist. Please enter new data');
            this.comments = [];
            this.loadData(0);
          }
          else if (data.message == "not found") {
            this.swal.info('Data exist not exist');
            this.comments = [];
            this.loadData(0);
          }
          else {

          }
        },
          error => {

            console.error('Service error:', error);
          });
    } else {
      this.swal.error('Please Select Comment Type First.');
    }

  }

  loadData(status: number, commentType?: string) {

    // if (status == 1) {
    //   this.deletetooltip ='UnArchive';
    //   if ((document.querySelector('.fa-trash') as HTMLElement) != null) {
    //     (document.querySelector('.fa-trash') as HTMLElement).classList.add("fa-trash-restore", "text-primary");
    //     (document.querySelector('.fa-trash') as HTMLElement).classList.remove("fa-trash", "text-danger");
    //   }
    // }
    // else {
    //   this.deletetooltip='Archive';
    //   if ((document.querySelector('.fa-trash-restore') as HTMLElement) != null) {
    //     (document.querySelector('.fa-trash-restore') as HTMLElement).classList.add("fa-trash", "text-danger");
    //     (document.querySelector('.fa-trash-restore') as HTMLElement).classList.remove("fa-trash-restore", "text-primary");
    //   }
    // }
    this.reqService.getComments(status)
      .subscribe(response => {
        this.flag = status;
        var data = response.data;

        data.map(res => { this.comments.push({ commentId: res.commentId, commentData: res.commentData, commentType: res.commentType }) });
        if (this.targetLoc === 'Vessel') {
          this.comments = this.comments.filter(res => res.commentType == commentType);
        }
        // this.dataSource.data = response.data;

        // this.dataSource.sort = this.sort;
        // this.dataSource.paginator = this.paginator;
        // this.clear();
        // (document.getElementById('collapse1') as HTMLElement).classList.remove("show");
      });
  }

  editComment(comment: any): void {

    this.selectedComment = comment;
    this.commentsForm.patchValue({
      commentId: comment.commentId,
      commentData: comment.commentData,
      commentType: comment.commentType
    });
  }
  cancelUpdate() {
    this.commentsForm.reset();
  }

  clear() {
    this.commentsForm.reset();
    if (this.targetLoc === 'Vessel') {
      this.commentType = 'internal'
      this.commentsForm.patchValue({ commentType: 'internal' })
    } else if (this.targetLoc === 'Office') {
      this.commentType = 'generic'
      this.commentsForm.patchValue({ commentType: 'generic' })
    }
  }

  setActiveComponent(comName: boolean): void {
    this.sidenavService.setActiveComponent(comName);
    this.isActive = comName;
  }

  sendApprove() {
    this.sidenavService.setSendApprovalPopUp(true);
  }

  FinalApprove() {
    this.sidenavService.setApprovalPopUp(true);
  }

}
