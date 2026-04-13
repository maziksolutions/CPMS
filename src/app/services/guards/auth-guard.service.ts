import { Injectable } from '@angular/core';
import { JwtHelperService } from '@auth0/angular-jwt';
import { environment } from 'src/environments/environment';
import { SwalToastService } from '../swal-toast.service';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { AuthService } from '../Auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuardService implements CanActivate {
  baseUrl = environment.apiurl;
  private linkurl = this.baseUrl + 'UserManagement/';
  constructor(private jwtHelper: JwtHelperService, private swal: SwalToastService,
    private router: Router, private authService: AuthService) { }

  async canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Promise<boolean> {
    const token = localStorage.getItem(Keys.token);
    if (token && !this.jwtHelper.isTokenExpired(token)) {
      return true;
    }
    try {
      const res: any = await this.authService.refreshToken().toPromise();
      localStorage.setItem(Keys.token, res.token);
      return true;
    } catch (err) {
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: state.url }
      });
      return false;
    }
  }
}
