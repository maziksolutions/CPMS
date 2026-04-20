import { Injectable } from '@angular/core';
import { JwtHelperService } from '@auth0/angular-jwt';
import { Keys } from 'src/app/Pages/Shared/localKeys';

@Injectable({
  providedIn: 'root'
})
export class AuthStatusService {

  constructor(private jwtHelper: JwtHelperService) { }

  // ✅ Helper: get valid token or null
  private getValidToken(): string | null {
    const token = localStorage.getItem(Keys.token);
    if (!token || token.split('.').length !== 3) {
      return null;
    }
    return token;
  }

  // ✅ Check authentication
  isAuthenticated(): boolean {
    const token = this.getValidToken();
    if (!token) return false;
    try {
      return !this.jwtHelper.isTokenExpired(token);
    } catch {
      return false;
    }
  }

  // ✅ Generic decode function
  private decodeTokenField(field: string, defaultValue: string = ''): string {
    const token = this.getValidToken();
    if (!token) return defaultValue;
    try {
      const decoded = this.jwtHelper.decodeToken(token);
      return decoded[field] ?? defaultValue;
    } catch {
      return defaultValue;
    }
  }

  // ✅ All your existing getters using safe decode
  userName(): string { return this.decodeTokenField('userName', 'userName'); }
  Designation(): string { return this.decodeTokenField('designation'); }
  userCode(): string { return this.decodeTokenField('userCode'); }
  JoiningDate(): string { return this.decodeTokenField('JoiningDate'); }
  DOB(): string { return this.decodeTokenField('DOB'); }
  MobileNumber(): string { return this.decodeTokenField('MobileNumber'); }
  location(): string { return this.decodeTokenField('location'); }
  FullName(): string { return this.decodeTokenField('fullName'); }
  Email(): string { return this.decodeTokenField('Email'); }
  companyName(): string { return this.decodeTokenField('companyName'); }
  userId(): string { return this.decodeTokenField('userid', 'userid'); }
  ModuleAccess(): string { return this.decodeTokenField('ModuleAccess'); }

}