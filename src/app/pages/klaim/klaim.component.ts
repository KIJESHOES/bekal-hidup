import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CrmService } from '../../core/crm.service';

@Component({
  selector: 'app-klaim',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './klaim.component.html',
  styleUrl: './klaim.component.scss',
})
export class KlaimComponent {
  private readonly fb = inject(FormBuilder);
  private readonly crm = inject(CrmService);

  submitted = signal(false);
  submitting = signal(false);
  errorMessage = signal<string | null>(null);

  serviceHighlights = [
    { icon: 'description', text: 'Ajukan klaim online kapan saja' },
    { icon: 'schedule', text: 'Proses verifikasi dalam 5 hari kerja' },
    { icon: 'headset_mic', text: 'Pendampingan tim klaim 24/7' },
  ];

  channels = [
    { icon: 'call', bg: '#E31E24', label: 'Call Center', value: '1500-280', sub: 'Senin–Jumat 08.00–17.00 WIB' },
    { icon: 'mail', bg: '#1F9D8A', label: 'Email Klaim', value: 'klaim@panindaiichi.co.id', sub: 'Respon dalam 1x24 jam' },
    { icon: 'location_on', bg: '#1BB3E8', label: 'Kantor Pusat', value: 'Panin Life Center', sub: 'Lantai 5, Jalan Letjen S. Parman Kav. 91, Jakarta Barat 11420.' },
  ];

  steps = [
    { title: 'Laporkan Kejadian', desc: 'Hubungi layanan darurat 24 jam kami secepatnya setelah kejadian terjadi, maksimal 30 hari sejak insiden.', icon: 'campaign' },
    { title: 'Siapkan Dokumen', desc: 'Kumpulkan dokumen pendukung seperti polis, kwitansi, laporan medis, atau surat keterangan kehilangan.', icon: 'folder_open' },
    { title: 'Ajukan Klaim Online', desc: 'Isi formulir klaim di bawah ini dan unggah dokumen pendukung melalui portal klaim kami.', icon: 'upload_file' },
    { title: 'Proses & Pencairan', desc: 'Tim kami akan meninjau klaim Anda dan mencairkan dana dalam 5 hari kerja setelah dokumen lengkap.', icon: 'payments' },
  ];

  documents = [
    'Salinan polis / e-Polis',
    'Formulir pengajuan klaim yang telah diisi lengkap',
    'Kwitansi atau bukti biaya medis asli',
    'Laporan medis dari dokter atau rumah sakit (jika klaim kesehatan)',
    'Surat keterangan dari maskapai (jika klaim keterlambatan atau bagasi)',
    'Fotokopi identitas (KTP/Paspor) pemegang polis',
  ];

  claimTypes = ['Biaya Medis', 'Keterlambatan Pesawat', 'Kehilangan Bagasi', 'Kecelakaan Diri', 'Lainnya'];

  claimForm = this.fb.group({
    policyNumber: ['', [Validators.required]],
    fullName: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required]],
    claimType: ['', [Validators.required]],
    incidentDate: ['', [Validators.required]],
    description: ['', [Validators.required, Validators.minLength(20)]],
  });

  submitClaim(): void {
    if (this.claimForm.invalid) {
      this.claimForm.markAllAsTouched();
      return;
    }
    this.errorMessage.set(null);
    this.submitting.set(true);
    const payload = this.claimForm.getRawValue() as {
      policyNumber: string;
      fullName: string;
      email: string;
      phone: string;
      claimType: string;
      incidentDate: string;
      description: string;
    };
    this.crm.submitClaim(payload).subscribe({
      next: () => {
        this.submitting.set(false);
        this.submitted.set(true);
        this.claimForm.reset();
      },
      error: (err) => {
        this.submitting.set(false);
        this.errorMessage.set(err?.error?.message || 'Gagal mengirim klaim. Silakan coba lagi.');
      },
    });
  }

  isInvalid(controlName: string): boolean {
    const control = this.claimForm.get(controlName);
    return !!control && control.invalid && (control.dirty || control.touched);
  }
}
