import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class LoadingService {
  private loadingCount = 0;
  private loadingSubject = new BehaviorSubject<boolean>(false);
  loading$ = this.loadingSubject.asObservable();

  start() {
    this.loadingCount++;
    if (this.loadingCount > 0) this.loadingSubject.next(true);
  }

  stop() {
    this.loadingCount = Math.max(0, this.loadingCount - 1);
    if (this.loadingCount === 0) this.loadingSubject.next(false);
  }

  isLoading() {
    return this.loadingSubject.value;
  }
}
