import { AfterViewInit, Component, ElementRef, inject, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent implements AfterViewInit {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  @ViewChild('googleBtn') googleBtn?: ElementRef<HTMLDivElement>;

  loading = signal(false);
  errorMessage = signal<string | null>(null);

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  ngAfterViewInit(): void {
    if (this.googleBtn) {
      this.auth.renderGoogleButton(this.googleBtn.nativeElement, (credential) => this.handleGoogleCredential(credential));
    }
  }

  isInvalid(name: string): boolean {
    const control = this.form.get(name);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.errorMessage.set(null);
    this.loading.set(true);
    const { email, password } = this.form.getRawValue();
    this.auth.login({ email: email!, password: password! }).subscribe({
      next: () => this.redirectAfterLogin(),
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err?.error?.message || 'Login gagal. Periksa kembali email dan password Anda.');
      },
    });
  }

  handleGoogleCredential(credential: string): void {
    this.errorMessage.set(null);
    this.loading.set(true);
    this.auth.loginWithGoogleCredential(credential).subscribe({
      next: () => this.redirectAfterLogin(),
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err?.error?.message || 'Login dengan Google gagal.');
      },
    });
  }

  private redirectAfterLogin(): void {
    this.loading.set(false);
    const redirect = this.route.snapshot.queryParamMap.get('redirect');
    if (redirect) {
      this.router.navigateByUrl(redirect);
      return;
    }
    if (!this.auth.user()?.profileComplete) {
      this.router.navigate(['/akun/profil'], { queryParams: { notice: 'Lengkapi profil nasabah agar dapat mengajukan polis.' } });
      return;
    }
    this.router.navigate(['/akun']);
  }
}
