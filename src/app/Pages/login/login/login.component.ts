import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { SwalToastService } from 'src/app/services/swal-toast.service';
import { UserManagementService } from 'src/app/services/user-management.service';
import { Keys } from '../../Shared/localKeys';
import { Router } from '@angular/router';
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

  passwordFieldType: string = 'password';
  constructor(private swal: SwalToastService,
    private userManagementService: UserManagementService,
    private router: Router, private fb: FormBuilder,
    //  private authStatusService: AuthStatusService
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


  loginHandler() {
    localStorage.clear();
    if (this.formControl.userName.invalid) {
      this.swal.error('User name is required');
      return;
    }
    if (this.formControl.password.invalid) {
      this.swal.error('Password is required');
      return;
    }
    if (this.loginForm.invalid) return;
    this.userManagementService.Auth(this.loginForm.value).subscribe((userDTO) => {
      if (userDTO.success) {
        localStorage.setItem(Keys.userId, userDTO.userId);
        localStorage.setItem(Keys.site, userDTO.site);
        localStorage.setItem(Keys.userName, userDTO.userName);
        localStorage.setItem(Keys.token, userDTO.token);
        localStorage.setItem(Keys.refreshtoken, userDTO.refreshToken);
        localStorage.setItem(Keys.logInTime, userDTO.logInTime);
        const logintime = localStorage.getItem(Keys.logInTime);
        const UserId = localStorage.getItem(Keys.userId);
        this.utfm.userActiveRecordId.setValue(0);
        this.utfm.city.setValue(this.City);
        this.utfm.country.setValue(this.Countryname);
        this.utfm.ip.setValue(this.Ip);
        this.utfm.userId.setValue(UserId);
        this.utfm.loginTime.setValue(logintime);
        const formData = new FormData();
        formData.append('data', JSON.stringify(this.usertimelogForm.value));
        this.userManagementService.AddUserActiveRecord(formData)
          .subscribe(
            response => {
              //localStorage.removeItem(Keys.logInTime);
              console.log('Response:', response);
            },

          );
        this.router.navigateByUrl("/welcome");
      }
      else {
        Swal.fire('', 'Username/Password not found', "error");
      }
    })

  }
  showPassword() {
    this.passwordFieldType = 'text';
  }
  hidePassword() {
    this.passwordFieldType = 'password';
  }
}
