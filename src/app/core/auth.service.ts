import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { AppUser, AuthResponse } from './models/user.model';

const TOKEN_KEY = 'bekalhidup_token';
const USER_KEY = 'bekalhidup_user';

declare global {
  interface Window {
    google?: any;
  }
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly _token = signal<string | null>(localStorage.getItem(TOKEN_KEY));
  private readonly _user = signal<AppUser | null>(this.readStoredUser());

  readonly user = this._user.asReadonly();
  readonly isAuthenticated = computed(() => !!this._token() && !!this._user());
  readonly isAdmin = computed(() => this._user()?.role === 'admin');
  readonly isCustomer = computed(() => this._user()?.role === 'customer');

  private readonly baseUrl = `${environment.apiUrl}/auth`;

  private readStoredUser(): AppUser | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      const user = JSON.parse(raw) as AppUser;
      if (!['customer', 'admin'].includes(user.role)) {
        localStorage.removeItem(USER_KEY);
        return null;
      }
      return user;
    } catch {
      localStorage.removeItem(USER_KEY);
      return null;
    }
  }

  get token(): string | null {
    return this._token();
  }

  private persist(res: AuthResponse): void {
    localStorage.setItem(TOKEN_KEY, res.token);
    localStorage.setItem(USER_KEY, JSON.stringify(res.user));
    this._token.set(res.token);
    this._user.set(res.user);
  }


  updateCurrentUser(user: AppUser): void {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    this._user.set(user);
  }

  clearSession(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this._token.set(null);
    this._user.set(null);
  }

  restoreSession(): void {
    const token = this._token();
    if (!token) {
      this.clearSession();
      return;
    }

    this.fetchCurrentUser().subscribe({
      next: ({ user }) => {
        localStorage.setItem(USER_KEY, JSON.stringify(user));
        this._user.set(user);
      },
      error: () => this.clearSession(),
    });
  }

  register(payload: { name: string; email: string; password: string; phone?: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/register`, payload).pipe(tap((res) => this.persist(res)));
  }

  login(payload: { email: string; password: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/login`, payload).pipe(tap((res) => this.persist(res)));
  }

  adminLogin(payload: { email: string; password: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/admin/login`, payload).pipe(tap((res) => this.persist(res)));
  }

  loginWithGoogleCredential(credential: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/google`, { credential }).pipe(tap((res) => this.persist(res)));
  }

  logout(redirectTo: string = '/'): void {
    this.clearSession();
    this.router.navigateByUrl(redirectTo);
  }

  fetchCurrentUser(): Observable<{ user: AppUser }> {
    return this.http.get<{ user: AppUser }>(`${this.baseUrl}/me`);
  }

  renderGoogleButton(element: HTMLElement, onCredential: (credential: string) => void): void {
    if (!window.google?.accounts?.id) {
      setTimeout(() => this.renderGoogleButton(element, onCredential), 300);
      return;
    }

    window.google.accounts.id.initialize({
      client_id: environment.googleClientId,
      callback: (response: { credential: string }) => onCredential(response.credential),
    });
    window.google.accounts.id.renderButton(element, {
      theme: 'outline',
      size: 'large',
      width: 320,
      shape: 'pill',
      text: 'continue_with',
    });
  }
}
