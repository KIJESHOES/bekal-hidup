import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-kontak',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './kontak.component.html',
  styleUrl: './kontak.component.scss',
})
export class KontakComponent {
  private readonly fb = inject(FormBuilder);

  submitted = signal(false);

  channels = [
    { icon: 'call', bg: '#E31E24', title: 'Call Center', value: '1500-280', desc: 'Senin–Jumat, 08.00–17.00 WIB' },
    { icon: 'mail', bg: '#FFD100', title: 'Email', value: 'cs@panindaiichi.co.id', desc: 'Respons dalam 1x24 jam' },
    { icon: 'location_on', bg: '#1BB3E8', title: 'Kantor Pusat', value: 'Panin Dai-ichi Life Center', desc: 'Jl. Letjen S. Parman No. Kav. 91, RT.1/RW.8, Kota Bambu Utara, Kec. Palmerah, Jakarta, Daerah Khusus Ibukota Jakarta 11420' },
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
    this.submitted.set(true);
    this.contactForm.reset();
  }

  isInvalid(controlName: string): boolean {
    const control = this.contactForm.get(controlName);
    return !!control && control.invalid && (control.dirty || control.touched);
  }
}
