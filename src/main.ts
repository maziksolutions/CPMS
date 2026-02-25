// main.ts
import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';
import { AppModule } from './app/app.module';
import { environment } from './environments/environment';
import { enableProdMode } from '@angular/core';
import { JwtHelperService } from '@auth0/angular-jwt';
import { Keys } from './app/Pages/Shared/localKeys';

// Enable Angular production mode if environment is production
if (environment.production) {
  enableProdMode();
}

// ⚡ Sanitize JWTs in localStorage before app bootstrap
(() => {
  const jwtHelper = new JwtHelperService();
  const token = localStorage.getItem(Keys.token);

  try {
    const isInvalid =
      !token ||                          // no token
      token === 'null' || token === 'undefined' ||  // stored as string 'null'/'undefined'
      token.split('.').length !== 3 ||    // invalid JWT structure
      jwtHelper.isTokenExpired(token);    // expired token

    if (isInvalid) {
      console.warn('Invalid or expired JWT detected. Clearing localStorage.');
      localStorage.clear();
    }
  } catch (error) {
    console.warn('Corrupt JWT detected. Clearing localStorage.', error);
    localStorage.clear();
  }
})();

// Bootstrap the Angular app
platformBrowserDynamic()
  .bootstrapModule(AppModule)
  .catch(err => console.error('Angular bootstrap failed:', err));