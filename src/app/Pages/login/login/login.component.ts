import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { Keys } from '../../Shared/localKeys';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/services/Auth/auth.service';
declare let Swal, PerfectScrollbar: any;
@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
  loginForm: FormGroup;
  userId: any;
  //#region UserTimeLog Data sets
  LogInTime: any;
  usertimelogForm: FormGroup;
  loaction: any;
  Countryname: any;
  Ip: any;
  City: any;
  //#endregion
  isSubmitting: boolean = false;
  passwordFieldType: string = 'password';
  returnUrl = '/';
  constructor(private swal: SwalToastService,
    private userManagementService: UserManagementService,
    private router: Router, private fb: FormBuilder,
    private authService: AuthService
  ) { }
  ngOnInit(): void {
    // this.userId = this.authStatusService.userId();
    this.loginForm = new FormGroup({
      userName: new FormControl('', Validators.required),
      password: new FormControl('', Validators.required)
    })

    //#region UserTimeLog form
    this.usertimelogForm = this.fb.group({
      userActiveRecordId: [0],
      userId: [''],
      module: ["QHSE"],
      loginTime: [''],
      city: [''],
      country: [''],
      ip: [''],
      timespent: [''],
      logOutTime: [''],
    });

    this.getLocation();
    //#endregion

  }
  get formControl() {
    return this.loginForm.controls;
  }
  get utfm() { return this.usertimelogForm.controls };
  //#region 

  getLocation() {
    // this.userManagementService.getloaction().subscribe((data) => {
    //   this.loaction=data;
    //   this.Countryname=this.loaction.country_name;
    //   this.Ip=this.loaction.ip;
    //   this.City=this.loaction.city;

    // });
  }


  //#endregion


  // loginHandler() {
  //   localStorage.clear();
  //   if (this.formControl.userName.invalid) {
  //     this.swal.error('User name is required');
  //     return;
  //   }
  //   if (this.formControl.password.invalid) {
  //     this.swal.error('Password is required');
  //     return;
  //   }
  //   if (this.loginForm.invalid) return;
  //   this.userManagementService.Auth(this.loginForm.value).subscribe((userDTO) => {
  //     if (userDTO.success) {
  //       localStorage.setItem(Keys.userId, userDTO.userId);
  //       localStorage.setItem(Keys.site, userDTO.site);
  //       localStorage.setItem(Keys.userName, userDTO.userName);
  //       localStorage.setItem(Keys.token, userDTO.token);
  //       localStorage.setItem(Keys.refreshtoken, userDTO.refreshToken);
  //       localStorage.setItem(Keys.logInTime, userDTO.logInTime);
  //       const logintime = localStorage.getItem(Keys.logInTime);
  //       const UserId = localStorage.getItem(Keys.userId);
  //       this.utfm.userActiveRecordId.setValue(0);
  //       this.utfm.city.setValue(this.City);
  //       this.utfm.country.setValue(this.Countryname);
  //       this.utfm.ip.setValue(this.Ip);
  //       this.utfm.userId.setValue(UserId);
  //       this.utfm.loginTime.setValue(logintime);
  //       const formData = new FormData();
  //       formData.append('data', JSON.stringify(this.usertimelogForm.value));
  //       this.userManagementService.AddUserActiveRecord(formData)
  //         .subscribe(
  //           response => {
  //             //localStorage.removeItem(Keys.logInTime);
  //             console.log('Response:', response);
  //           },

  //         );
  //       this.router.navigateByUrl("/welcome");
  //     }
  //     else {
  //       Swal.fire('', 'Username/Password not found', "error");
  //     }
  //   })

  // }
  showPassword() {
    this.passwordFieldType = 'text';
  }
  hidePassword() {
    this.passwordFieldType = 'password';
  }
  loginHandler() {
    if (this.loginForm.invalid) return;
    const { userName, password } = this.loginForm.value;
    this.isSubmitting = true;
    const startTime = Date.now();
    const MIN_LOADING_MS = 1200; // ensure user sees "Logging in..."
    const SUCCESS_SHOW_MS = 1500; // show "Logged in" briefly
    Swal.fire({
      title: 'Logging in... ',
      html: 'Please wait',
      allowOutsideClick: false,
      allowEscapeKey: false,
      didOpen: () => { Swal.showLoading(); }
    });
    this.authService.login(userName, password).subscribe({
      next: (response) => {
        const elapsed = Date.now() - startTime;
        const remaining = Math.max(0, MIN_LOADING_MS - elapsed);
        setTimeout(() => {
          Swal.close();
          if (response.success) {
            localStorage.removeItem('sepValid');
            localStorage.setItem(Keys.userId, response.userId);
            localStorage.setItem(Keys.site, response.site);
            //localStorage.setItem(Keys.userName, response.userName);
            localStorage.setItem(Keys.token, response.token);
            //localStorage.setItem(Keys.refreshtoken, response.refreshToken);
            //localStorage.setItem(Keys.Permission, response?.userPermissions?.responseData);
            Swal.fire({ icon: 'success', title: 'Logged in', text: 'Welcome', timer: SUCCESS_SHOW_MS, showConfirmButton: false });
            setTimeout(() => this.router.navigateByUrl(
              this.returnUrl !== '/' && this.returnUrl !== '/login'
                ? this.returnUrl
                : '/welcome'
            ), SUCCESS_SHOW_MS + 100);
            //setTimeout(() => this.router.navigateByUrl("/welcome"), SUCCESS_SHOW_MS + 100);
          }
          // localStorage.setItem(Keys.token, response.token);
          // localStorage.setItem(Keys.userId, response.userId);
          // sessionStorage.removeItem('returnUrl');
          // this.router.navigateByUrl(
          //   this.returnUrl !== '/' && this.returnUrl !== '/login'
          //     ? this.returnUrl
          //     : '/welcome'
          // );
        }, remaining);
      },
      error: (err) => {
        if (err.status === 401) {
          Swal.fire('', 'Username/Password not found', "error");
        } else {
          Swal.fire('', 'Something went wrong', "error");
        }
      }
    });
  }

  // loginHandler() {
  //   // Proceed with login regardless of health banner; real errors will be handled
  //   if (this.formControl.userName.invalid) {
  //     this.swal.error('User name is required');
  //     return;
  //   }
  //   if (this.formControl.password.invalid) {
  //     this.swal.error('Password is required');
  //     return;
  //   }
  //   if (this.loginForm.invalid) return;
  //   this.isSubmitting = true;
  //   const startTime = Date.now();
  //   const MIN_LOADING_MS = 1200; // ensure user sees "Logging in..."
  //   const SUCCESS_SHOW_MS = 1500; // show "Logged in" briefly
  //   Swal.fire({
  //     title: 'Logging in... ',
  //     html: 'Please wait',
  //     allowOutsideClick: false,
  //     allowEscapeKey: false,
  //     didOpen: () => { Swal.showLoading(); }
  //   });
  //   this.userManagementService.Auth(this.loginForm.value).subscribe({
  //     next: (response) => {
  //       const elapsed = Date.now() - startTime;
  //       const remaining = Math.max(0, MIN_LOADING_MS - elapsed);
  //       setTimeout(() => {
  //         Swal.close();
  //         if (response.success) {
  //           localStorage.removeItem('sepValid');
  //           localStorage.setItem(Keys.userId, response.userId);
  //           localStorage.setItem(Keys.site, response.site);
  //           localStorage.setItem(Keys.userName, response.userName);
  //           localStorage.setItem(Keys.token, response.token);
  //           localStorage.setItem(Keys.refreshtoken, response.refreshToken);
  //           localStorage.setItem(Keys.Permission, response?.userPermissions?.responseData);
  //           Swal.fire({ icon: 'success', title: 'Logged in', text: 'Welcome', timer: SUCCESS_SHOW_MS, showConfirmButton: false });
  //           setTimeout(() => this.router.navigateByUrl("/welcome"), SUCCESS_SHOW_MS + 100);
  //         }
  //         else {
  //           Swal.fire('', 'Username/Password not found', "error");
  //         }
  //       }, remaining);
  //     },
  //     error: () => {
  //       const elapsed = Date.now() - startTime;
  //       const remaining = Math.max(0, MIN_LOADING_MS - elapsed);
  //       setTimeout(() => {
  //         Swal.close();
  //         Swal.fire('', 'Login failed. Please try again', 'error');
  //       }, remaining);
  //     },
  //     complete: () => {
  //       this.isSubmitting = false;
  //     }
  //   })

  // }
}

