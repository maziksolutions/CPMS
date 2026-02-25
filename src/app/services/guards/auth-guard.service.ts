import { Injectable } from '@angular/core';
import { JwtHelperService } from '@auth0/angular-jwt';
import { environment } from 'src/environments/environment';
import { SwalToastService } from '../swal-toast.service';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Keys } from 'src/app/Pages/Shared/localKeys';

@Injectable({
  providedIn: 'root'
})
export class AuthGuardService implements CanActivate{
  baseUrl = environment.apiurl;
  private linkurl = this.baseUrl + 'UserManagement/';
  constructor(private jwtHelper: JwtHelperService,private swal: SwalToastService,
    private router: Router,private httpClient: HttpClient) { }

    // async canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Promise<boolean> {      
    //   const token = localStorage.getItem(Keys.token);
    //   if (!token || token === 'null' || token === 'undefined' || token === '') {
    //     return this.router.navigate(['login']);
    //   }
    //  if (this.jwtHelper && !this.jwtHelper.isTokenExpired(token)) {
    //     return true;
    //   }
    //   const isRefreshSuccess = await this.tryRefreshingTokens(token);
    //   if (!isRefreshSuccess) {
    //     this.swal.infoPopUp('Your session has expired. Please log in again to continue');
    //     this.router.navigate(['login'], { queryParams: { returnUrl: state.url } });
    //   }
    //   return isRefreshSuccess;
    // }

async canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Promise<boolean> {
  const token = localStorage.getItem(Keys.token);

  // Invalid or malformed token
  if (!token || token === 'null' || token.split('.').length !== 3) {
    localStorage.clear();
    this.router.navigate(['/login']);
    return false;
  }

  // Token expired
  if (this.jwtHelper.isTokenExpired(token)) {
    const refreshed = await this.tryRefreshingTokens(token);
    if (!refreshed) {
      this.swal.infoPopUp('Your session has expired. Please log in again.');
      localStorage.clear();
      this.router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
      return false;
    }
  }

  return true;
}



    private async tryRefreshingTokens(token: string): Promise<boolean> {
      // Try refreshing tokens using refresh token
      const refreshToken: string = (localStorage.getItem(Keys.refreshtoken)!);
      if (!token || !refreshToken) { 
        return false;
      }
      const credentials = JSON.stringify({ token: token, refreshToken: refreshToken });
      let isRefreshSuccess: boolean;
      try {
        const response = await this.httpClient.post(this.linkurl+"refreshtoken", credentials, {
          headers: new HttpHeaders({
            "Content-Type": "application/json"
          }),
          observe: 'response'
        }).toPromise();
        // If token refresh is successful, set new tokens in local storage.
        const newToken = (<any>response).body.token;
        const newRefreshToken = (<any>response).body.refreshToken;
        localStorage.setItem(Keys.token, newToken);
        localStorage.setItem(Keys.refreshtoken, newRefreshToken);
        isRefreshSuccess = true;
      }
      catch (ex) {      
        isRefreshSuccess = false;
      }
      // console.log(isRefreshSuccess)
      return isRefreshSuccess;
    }
}
