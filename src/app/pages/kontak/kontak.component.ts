import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CrmService } from '../../core/crm.service';

@Component({
  selector: 'app-kontak',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './kontak.component.html',
  styleUrl: './kontak.component.scss',
})
export class KontakComponent {
  private readonly fb = inject(FormBuilder);
  private readonly crm = inject(CrmService);

  submitted = signal(false);
  submitting = signal(false);
  errorMessage = signal<string | null>(null);

  channels = [
    { icon: 'call', bg: '#E31E24', title: 'Call Center', value: '1500-280', desc: 'Senin–Jumat, 08.00–17.00 WIB' },
    { icon: 'mail', bg: '#1F9D8A', title: 'Email', value: 'cs@panindaiichi.co.id', desc: 'Respons dalam 1x24 jam' },
    { icon: 'location_on', bg: '#1BB3E8', title: 'Kantor Pusat', value: 'Panin Life Center', desc: 'Lantai 5, Jalan Letjen S. Parman Kav. 91, Jakarta Barat 11420.' },
  ];

  contactForm = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    subject: ['', Validators.required],
    message: ['', [Validators.required, Validators.minLength(10)]],
  });

  submitContact(): void {
    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      return;
    }
    this.errorMessage.set(null);
    this.submitting.set(true);
    const payload = this.contactForm.getRawValue() as { name: string; email: string; subject: string; message: string };
    this.crm.submitContact(payload).subscribe({
      next: () => {
        this.submitting.set(false);
        this.submitted.set(true);
        this.contactForm.reset();
      },
      error: (err) => {
        this.submitting.set(false);
        this.errorMessage.set(err?.error?.message || 'Gagal mengirim pesan. Silakan coba lagi.');
      },
    });
  }

  isInvalid(controlName: string): boolean {
    const control = this.contactForm.get(controlName);
    return !!control && control.invalid && (control.dirty || control.touched);
  }
}
