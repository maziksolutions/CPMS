import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class LoaderService {
  private messageSource = new BehaviorSubject(false);
  isLoading = this.messageSource.asObservable();
  setLoadingStatus(message: boolean): void {
    this.messageSource.next(message)
  }
  getLoadingStatus(): Observable<boolean> {
    return this.isLoading;
  }
  constructor() { }

}
