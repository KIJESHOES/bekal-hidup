import { AfterViewInit, Component, ElementRef, inject, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { AuthService } from '../../core/auth.service';

function passwordsMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirm = control.get('confirmPassword')?.value;
  return password && confirm && password !== confirm ? { passwordMismatch: true } : null;
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
})
export class RegisterComponent implements AfterViewInit {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  @ViewChild('googleBtn') googleBtn?: ElementRef<HTMLDivElement>;

  loading = signal(false);
  errorMessage = signal<string | null>(null);

  form = this.fb.group(
    {
      name: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      phone: [''],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]],
    },
    { validators: passwordsMatchValidator }
  );

  ngAfterViewInit(): void {
    if (this.googleBtn) {
      this.auth.renderGoogleButton(this.googleBtn.nativeElement, (credential) => this.handleGoogleCredential(credential));
    }
  }

  isInvalid(name: string): boolean {
    const control = this.form.get(name);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  get passwordMismatch(): boolean {
    return this.form.hasError('passwordMismatch') && !!this.form.get('confirmPassword')?.touched;
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.errorMessage.set(null);
    this.loading.set(true);
    const { name, email, phone, password } = this.form.getRawValue();
    this.auth.register({ name: name!, email: email!, password: password!, phone: phone || undefined }).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/akun/profil'], { queryParams: { notice: 'Lengkapi data nasabah dan ahli waris sebelum membeli polis.' } });
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err?.error?.message || 'Pendaftaran gagal. Silakan coba lagi.');
      },
    });
  }

  handleGoogleCredential(credential: string): void {
    this.errorMessage.set(null);
    this.loading.set(true);
    this.auth.loginWithGoogleCredential(credential).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/akun/profil'], { queryParams: { notice: 'Lengkapi data nasabah dan ahli waris sebelum membeli polis.' } });
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err?.error?.message || 'Pendaftaran dengan Google gagal.');
      },
    });
  }
}
