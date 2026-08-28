import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { AccountService } from '../../../core/account.service';

function matchPassword(control: AbstractControl): ValidationErrors | null {
  const next = control.get('newPassword')?.value;
  const confirm = control.get('confirmPassword')?.value;
  return next && confirm && next !== confirm ? { mismatch: true } : null;
}

@Component({
  selector: 'app-account-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './account-password.component.html',
})
export class AccountPasswordComponent {
  private readonly fb = inject(FormBuilder);
  private readonly account = inject(AccountService);

  saving = signal(false);
  message = signal<string | null>(null);
  error = signal<string | null>(null);

  form = this.fb.group(
    {
      currentPassword: [''],
      newPassword: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required],
    },
    { validators: matchPassword }
  );

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    this.saving.set(true);
    this.message.set(null);
    this.error.set(null);
    this.account.changePassword({ currentPassword: value.currentPassword || undefined, newPassword: value.newPassword! }).subscribe({
      next: ({ message }) => {
        this.saving.set(false);
        this.message.set(message);
        this.form.reset();
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(err?.error?.message || 'Kata sandi gagal diperbarui.');
      },
    });
  }
}
