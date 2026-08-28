import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AccountService } from '../../../core/account.service';
import { AuthService } from '../../../core/auth.service';
import { BeneficiaryProfile, CustomerProfile } from '../../../core/models/user.model';

@Component({
  selector: 'app-account-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './account-profile.component.html',
  styleUrl: './account-profile.component.scss',
})
export class AccountProfileComponent {
  private readonly fb = inject(FormBuilder);
  private readonly account = inject(AccountService);
  private readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  loading = signal(true);
  saving = signal(false);
  message = signal<string | null>(null);
  error = signal<string | null>(null);
  notice = this.route.snapshot.queryParamMap.get('notice');
  nextUrl = this.route.snapshot.queryParamMap.get('next');

  readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: [{ value: '', disabled: true }, [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    gender: ['', Validators.required],
    birthDate: ['', Validators.required],
    maritalStatus: ['', Validators.required],
    identityNumber: ['', [Validators.required, Validators.minLength(8)]],
    address: ['', Validators.required],
    city: ['', Validators.required],
    postalCode: ['', [Validators.required, Validators.minLength(5)]],
    consentMarketing: [false],
    beneficiaries: this.fb.array([]),
  });

  constructor() {
    this.loadProfile();
  }

  get beneficiaries(): FormArray {
    return this.form.get('beneficiaries') as FormArray;
  }

  private createBeneficiary(value?: Partial<BeneficiaryProfile>) {
    return this.fb.group({
      name: [value?.name || '', Validators.required],
      gender: [value?.gender || '', Validators.required],
      birthDate: [value?.birthDate || '', Validators.required],
      relationship: [value?.relationship || '', Validators.required],
    });
  }

  addBeneficiary(value?: Partial<BeneficiaryProfile>): void {
    this.beneficiaries.push(this.createBeneficiary(value));
  }

  removeBeneficiary(index: number): void {
    if (this.beneficiaries.length <= 1) return;
    this.beneficiaries.removeAt(index);
  }

  loadProfile(): void {
    this.account.getProfile().subscribe({
      next: ({ profile }) => {
        this.form.patchValue({
          name: profile.name,
          email: profile.email,
          phone: profile.phone || '',
          gender: profile.gender || '',
          birthDate: profile.birthDate || '',
          maritalStatus: profile.maritalStatus || '',
          identityNumber: profile.identityNumber || '',
          address: profile.address || '',
          city: profile.city || '',
          postalCode: profile.postalCode || '',
          consentMarketing: !!profile.consentMarketing,
        });
        this.beneficiaries.clear();
        if (profile.beneficiaries.length) {
          profile.beneficiaries.forEach((b) => this.addBeneficiary(b));
        } else {
          this.addBeneficiary();
        }
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.message || 'Data profil tidak dapat dimuat.');
      },
    });
  }

  isInvalid(name: string): boolean {
    const control = this.form.get(name);
    return !!control && control.invalid && (control.touched || control.dirty);
  }

  save(): void {
    if (this.form.invalid || this.beneficiaries.length < 1) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.message.set(null);
    this.error.set(null);
    const value = this.form.getRawValue();

    this.account.updateProfile(value as Partial<CustomerProfile>).subscribe({
      next: ({ profile, message }) => {
        this.saving.set(false);
        this.message.set(message);
        const current = this.auth.user();
        if (current) {
          this.auth.updateCurrentUser({
            ...current,
            name: profile.name,
            phone: profile.phone,
            gender: profile.gender,
            birthDate: profile.birthDate,
            maritalStatus: profile.maritalStatus,
            identityNumber: profile.identityNumber,
            address: profile.address,
            city: profile.city,
            postalCode: profile.postalCode,
            consentMarketing: profile.consentMarketing,
            profileComplete: profile.profileComplete,
          });
        }
        if (profile.profileComplete && this.nextUrl) {
          this.router.navigateByUrl(this.nextUrl);
        }
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(err?.error?.message || 'Data profil gagal disimpan.');
      },
    });
  }
}
