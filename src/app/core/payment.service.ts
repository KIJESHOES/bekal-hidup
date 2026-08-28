import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'expired' | 'cancelled' | 'challenge';

export interface PaymentOrder {
  id: string;
  orderId: string;
  userId: string;
  policyId: string | null;
  productSlug: string;
  productName: string;
  planCode: string | null;
  planName: string | null;
  amount: number;
  coverageStartDate: string | null;
  destination?: string | null;
  departDate?: string | null;
  returnDate?: string | null;
  participants?: string | null;
  insuredName: string;
  insuredEmail: string;
  insuredPhone: string;
  healthStatementAccepted: boolean;
  termsAccepted: boolean;
  agreementVersion: string | null;
  agreementAcceptedAt: string | null;
  applicationSnapshot?: any;
  status: PaymentStatus;
  paymentType: string | null;
  transactionStatus: string | null;
  transactionId: string | null;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
  customerName?: string;
  customerEmail?: string;
}

export interface CreatePaymentResponse {
  order: PaymentOrder;
  demoMode: boolean;
  sandbox: boolean;
  snapToken?: string;
  redirectUrl?: string;
  clientKey?: string;
  snapJsUrl?: string;
}

type SnapCallbacks = {
  onSuccess?: (result: unknown) => void;
  onPending?: (result: unknown) => void;
  onError?: (result: unknown) => void;
  onClose?: () => void;
};

declare global {
  interface Window {
    snap?: {
      pay: (token: string, callbacks?: SnapCallbacks) => void;
    };
  }
}

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/payments`;

  createPayment(payload: {
    productSlug: string;
    planCode: string;
    coverageStartDate: string;
    healthDeclaration: 'yes' | 'no';
    termsAccepted: boolean;
    applicationAccepted: boolean;
  }): Observable<CreatePaymentResponse> {
    return this.http.post<CreatePaymentResponse>(`${this.baseUrl}/create`, payload);
  }

  simulatePayment(
    orderId: string,
    status: 'paid' | 'pending' | 'failed',
    paymentType: string
  ): Observable<{ order: PaymentOrder; message?: string }> {
    return this.http.post<{ order: PaymentOrder; message?: string }>(
      `${this.baseUrl}/${encodeURIComponent(orderId)}/demo-status`,
      { status, paymentType }
    );
  }

  syncPayment(orderId: string): Observable<{ order: PaymentOrder; message?: string }> {
    return this.http.post<{ order: PaymentOrder; message?: string }>(
      `${this.baseUrl}/${encodeURIComponent(orderId)}/sync`,
      {}
    );
  }

  getPaymentStatus(orderId: string): Observable<{ order: PaymentOrder; demoMode?: boolean }> {
    return this.http.get<{ order: PaymentOrder; demoMode?: boolean }>(`${this.baseUrl}/${encodeURIComponent(orderId)}/status`);
  }

  getMyPayments(): Observable<{ orders: PaymentOrder[] }> {
    return this.http.get<{ orders: PaymentOrder[] }>(`${this.baseUrl}/my`);
  }

  getPayments(status?: string): Observable<{ orders: PaymentOrder[] }> {
    const query = status ? `?status=${encodeURIComponent(status)}` : '';
    return this.http.get<{ orders: PaymentOrder[] }>(`${this.baseUrl}${query}`);
  }

  async openSnap(
    snapToken: string,
    clientKey: string,
    snapJsUrl: string,
    callbacks: SnapCallbacks,
    redirectUrl?: string
  ): Promise<void> {
    try {
      await this.loadSnapScript(clientKey, snapJsUrl);
      if (!window.snap?.pay) throw new Error('Snap.js tidak tersedia.');
      window.snap.pay(snapToken, callbacks);
    } catch (error) {
      if (redirectUrl) {
        window.location.href = redirectUrl;
        return;
      }
      throw error;
    }
  }

  private loadSnapScript(clientKey: string, snapJsUrl: string): Promise<void> {
    if (window.snap?.pay) return Promise.resolve();

    const existing = document.getElementById('midtrans-snap-script') as HTMLScriptElement | null;
    if (existing) {
      return new Promise((resolve, reject) => {
        if (window.snap?.pay) return resolve();
        existing.addEventListener('load', () => resolve(), { once: true });
        existing.addEventListener('error', () => reject(new Error('Gagal memuat Snap.js.')), { once: true });
      });
    }

    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.id = 'midtrans-snap-script';
      script.src = snapJsUrl;
      script.setAttribute('data-client-key', clientKey);
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Gagal memuat Snap.js.'));
      document.body.appendChild(script);
    });
  }
}
