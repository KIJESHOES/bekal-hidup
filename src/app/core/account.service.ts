import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { CustomerProfile } from './models/user.model';

@Injectable({ providedIn: 'root' })
export class AccountService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/account`;

  getProfile(): Observable<{ profile: CustomerProfile }> {
    return this.http.get<{ profile: CustomerProfile }>(`${this.baseUrl}/profile`);
  }

  updateProfile(payload: Partial<CustomerProfile>): Observable<{ message: string; profile: CustomerProfile }> {
    return this.http.put<{ message: string; profile: CustomerProfile }>(`${this.baseUrl}/profile`, payload);
  }

  changePassword(payload: { currentPassword?: string; newPassword: string }): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.baseUrl}/change-password`, payload);
  }
}
