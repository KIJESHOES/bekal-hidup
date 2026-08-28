import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AccountService } from '../../core/account.service';
import { Product, ProductPlan } from '../../core/product.model';
import { ProductsService } from '../../core/products.service';
import { CustomerProfile } from '../../core/models/user.model';
import { PaymentOrder, PaymentService, PaymentStatus } from '../../core/payment.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.scss',
})
export class CheckoutComponent {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly products = inject(ProductsService);
  private readonly payments = inject(PaymentService);
  private readonly account = inject(AccountService);

  product = signal<Product | null>(null);
  profile = signal<CustomerProfile | null>(null);
  step = signal(1);
  processing = signal(false);
  paymentReady = signal(false);
  demoMode = signal(false);
  order = signal<PaymentOrder | null>(null);
  message = signal<string | null>(null);
  error = signal<string | null>(null);
  paymentMethod = signal('demo_qris');
  planCode = signal('');

  readonly form = this.fb.group({
    planCode: ['', Validators.required],
    coverageStartDate: [this.today(), Validators.required],
    healthDeclaration: ['', Validators.required],
    applicationAccepted: [false, Validators.requiredTrue],
    termsAccepted: [false, Validators.requiredTrue],
  });

  selectedPlan = computed<ProductPlan | null>(() => {
    const product = this.product();
    const code = this.planCode();
    return product?.plans?.find((plan) => plan.code === code) || product?.plans?.[0] || null;
  });

  readonly exclusions = [
    'Penyakit, cedera, atau kondisi yang sudah ada sebelum tanggal mulai pertanggungan.',
    'Penyakit tertentu yang terjadi dalam 12 bulan pertama, termasuk katarak; gangguan telinga, hidung dan tenggorokan; tiroid; tuberkulosis atau asma; penyakit jantung dan pembuluh darah; hipertensi; diabetes.',
    'Gangguan lambung atau saluran cerna tertentu, gangguan kandung empedu, pankreas, ginjal dan saluran kemih.',
    'Kanker, tumor, benjolan atau kista; gangguan sistem reproduksi; hernia atau haemorrhoid; hepatitis atau gangguan hati.',
    'Gangguan saraf tertentu serta kelainan atau penyakit pada tulang belakang dan region lutut.',
  ];

  readonly applicationStatements = [
    'Data yang diisi pada pengajuan telah dibaca dan diisi dengan benar serta dapat dipertanggungjawabkan.',
    'Jawaban pada pengajuan menjadi dasar penerbitan polis dan berlakunya pertanggungan.',
    'Penanggung dapat melakukan seleksi risiko dan menolak pengajuan berdasarkan hasil seleksi tersebut.',
    'Informasi medis yang diperlukan untuk proses pertanggungan dapat diminta sesuai ketentuan yang berlaku.',
    'Data dan keterangan dapat digunakan untuk rangkaian proses pengajuan, pembayaran, klaim, pelayanan dan administrasi polis.',
    'Alamat, nomor telepon dan email yang diberikan dapat digunakan sebagai media komunikasi polis.',
    'Pertanggungan mulai berjalan sejak tanggal berlaku polis.',
    'Polis dan pemberitahuan dapat diterbitkan dalam bentuk digital atau elektronik.',
  ];

  readonly healthStatement =
    'Saya menyatakan bahwa saat ini saya berada dalam kondisi sehat secara fisik dan mental, tidak sedang dalam perawatan karena penyakit atau kecelakaan, serta tidak memiliki kondisi atau riwayat kesehatan yang termasuk dalam pernyataan kesehatan pada pengajuan. Saya juga menyatakan tidak memiliki pekerjaan atau hobi yang berisiko tinggi terhadap kesehatan dan keselamatan.';

  constructor() {
    const slug = this.route.snapshot.paramMap.get('slug') || '';
    const product = this.products.getBySlug(slug);
    if (!product) {
      this.router.navigate(['/produk']);
      return;
    }
    this.product.set(product);
    const firstPlan = product.plans?.[0]?.code || product.slug;
    this.planCode.set(firstPlan);
    this.form.patchValue({ planCode: firstPlan });

    this.account.getProfile().subscribe({
      next: ({ profile }) => {
        this.profile.set(profile);
        if (!profile.profileComplete) {
          this.router.navigate(['/akun/profil'], {
            queryParams: {
              next: `/checkout/${product.slug}`,
              notice: 'Lengkapi data nasabah dan ahli waris sebelum membeli polis.',
            },
          });
        }
      },
      error: () => this.router.navigate(['/akun/profil']),
    });
  }

  private today(): string {
    const d = new Date();
    const offset = d.getTimezoneOffset();
    return new Date(d.getTime() - offset * 60_000).toISOString().slice(0, 10);
  }

  choosePlan(code: string): void {
    this.planCode.set(code);
    this.form.controls.planCode.setValue(code);
    this.form.controls.planCode.markAsDirty();
  }

  nextFromPlan(): void {
    if (this.form.controls.planCode.invalid || this.form.controls.coverageStartDate.invalid) {
      this.form.controls.planCode.markAsTouched();
      this.form.controls.coverageStartDate.markAsTouched();
      return;
    }
    this.step.set(2);
    this.scrollTop();
  }

  nextFromHealth(): void {
    const answer = this.form.controls.healthDeclaration.value;
    if (!answer) {
      this.form.controls.healthDeclaration.markAsTouched();
      return;
    }
    if (answer !== 'yes') {
      this.error.set('Pengajuan tidak dapat dilanjutkan karena pernyataan kesehatan dijawab Tidak.');
      return;
    }
    this.error.set(null);
    this.step.set(3);
    this.scrollTop();
  }

  back(): void {
    this.error.set(null);
    this.message.set(null);
    this.paymentReady.set(false);
    this.step.update((s) => Math.max(1, s - 1));
    this.scrollTop();
  }

  formatAmount(amount: number): string {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);
  }

  formatDate(value?: string | null): string {
    if (!value) return '-';
    return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }).format(new Date(`${value}T00:00:00`));
  }

  preparePayment(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const product = this.product();
    const plan = this.selectedPlan();
    if (!product || !plan) return;

    this.processing.set(true);
    this.error.set(null);
    this.message.set(null);

    this.payments
      .createPayment({
        productSlug: product.slug,
        planCode: plan.code,
        coverageStartDate: this.form.controls.coverageStartDate.value!,
        healthDeclaration: this.form.controls.healthDeclaration.value as 'yes' | 'no',
        termsAccepted: !!this.form.controls.termsAccepted.value,
        applicationAccepted: !!this.form.controls.applicationAccepted.value,
      })
      .subscribe({
        next: async (response) => {
          this.order.set(response.order);
          this.demoMode.set(response.demoMode);
          this.processing.set(false);

          if (response.demoMode) {
            this.paymentReady.set(true);
            this.message.set('Order sandbox dibuat. Pilih metode pembayaran lalu jalankan simulasi.');
            return;
          }

          if (!response.snapToken || !response.clientKey || !response.snapJsUrl) {
            this.error.set('Konfigurasi Midtrans Sandbox belum lengkap.');
            return;
          }

          try {
            await this.payments.openSnap(
              response.snapToken,
              response.clientKey,
              response.snapJsUrl,
              {
                onSuccess: () => this.verifyPayment(response.order.orderId),
                onPending: () => this.verifyPayment(response.order.orderId),
                onError: () => this.verifyPayment(response.order.orderId),
                onClose: () => this.message.set('Jendela pembayaran ditutup. Order tetap tersimpan.'),
              },
              response.redirectUrl
            );
          } catch {
            this.error.set('Halaman pembayaran Midtrans Sandbox tidak dapat dibuka.');
          }
        },
        error: (err) => {
          this.processing.set(false);
          if (err?.error?.code === 'PROFILE_INCOMPLETE') {
            this.router.navigate(['/akun/profil'], {
              queryParams: { next: `/checkout/${product.slug}`, notice: 'Lengkapi profil sebelum melanjutkan pembelian.' },
            });
            return;
          }
          this.error.set(err?.error?.message || 'Pengajuan pembayaran tidak dapat diproses.');
        },
      });
  }

  simulate(status: 'paid' | 'pending' | 'failed'): void {
    const order = this.order();
    if (!order) return;
    this.processing.set(true);
    this.error.set(null);

    this.payments.simulatePayment(order.orderId, status, this.paymentMethod()).subscribe({
      next: ({ order: updated, message }) => {
        this.order.set(updated);
        this.processing.set(false);
        this.message.set(message || this.statusMessage(updated.status));
        if (updated.status === 'paid') {
          this.step.set(4);
          this.scrollTop();
        }
      },
      error: (err) => {
        this.processing.set(false);
        this.error.set(err?.error?.message || 'Simulasi pembayaran gagal dijalankan.');
      },
    });
  }

  verifyPayment(orderId?: string): void {
    const id = orderId || this.order()?.orderId;
    if (!id) return;
    this.processing.set(true);
    this.payments.syncPayment(id).subscribe({
      next: ({ order, message }) => {
        this.order.set(order);
        this.processing.set(false);
        this.message.set(message || this.statusMessage(order.status));
        if (order.status === 'paid') {
          this.step.set(4);
          this.scrollTop();
        }
      },
      error: (err) => {
        this.processing.set(false);
        this.error.set(err?.error?.message || 'Status pembayaran tidak dapat diperiksa.');
      },
    });
  }

  statusMessage(status: PaymentStatus): string {
    const messages: Record<PaymentStatus, string> = {
      paid: 'Pembayaran berhasil dan polis sudah diterbitkan.',
      pending: 'Pembayaran masih menunggu penyelesaian.',
      challenge: 'Pembayaran sedang dalam pemeriksaan.',
      failed: 'Pembayaran gagal.',
      expired: 'Waktu pembayaran telah berakhir.',
      cancelled: 'Pembayaran dibatalkan.',
    };
    return messages[status];
  }

  private scrollTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
