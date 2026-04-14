import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import { JwtHelperService } from '@auth0/angular-jwt';
import { firstValueFrom } from 'rxjs';
import { Keys } from 'src/app/Pages/Shared/localKeys';
import { TokenRefreshService } from '../Auth/token-refresh.service';


@Injectable({ providedIn: 'root' })
export class AuthGuardService {

  constructor(
    private jwtHelper: JwtHelperService,
    private router: Router,
    private tokenRefreshService: TokenRefreshService
  ) { }

  async canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Promise<boolean> {
    const token = localStorage.getItem(Keys.token);

    if (token && !this.jwtHelper.isTokenExpired(token)) {
      return true;
    }


    try {
      await firstValueFrom(this.tokenRefreshService.refresh());
      return true;
    } catch {
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: state.url }
      });
      return false;
    }
  }
}