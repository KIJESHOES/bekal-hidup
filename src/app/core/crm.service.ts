import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { CrmClaim, CrmContact, CrmCustomer, CrmPolicy, DashboardStats } from './models/crm.model';

@Injectable({
  providedIn: 'root',
})
export class CrmService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  // Dashboard
  getDashboardStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.baseUrl}/dashboard/stats`);
  }

  // Customers
  getCustomers(params: { q?: string; status?: string } = {}): Observable<{ customers: CrmCustomer[] }> {
    let query = '';
    const parts: string[] = [];
    if (params.q) parts.push(`q=${encodeURIComponent(params.q)}`);
    if (params.status) parts.push(`status=${encodeURIComponent(params.status)}`);
    if (parts.length) query = `?${parts.join('&')}`;
    return this.http.get<{ customers: CrmCustomer[] }>(`${this.baseUrl}/customers${query}`);
  }

  getCustomerDetail(id: string): Observable<{ customer: CrmCustomer; policies: CrmPolicy[]; claims: CrmClaim[] }> {
    return this.http.get<{ customer: CrmCustomer; policies: CrmPolicy[]; claims: CrmClaim[] }>(`${this.baseUrl}/customers/${id}`);
  }

  updateCustomerStatus(id: string, status: 'active' | 'inactive'): Observable<{ message: string }> {
    return this.http.patch<{ message: string }>(`${this.baseUrl}/customers/${id}/status`, { status });
  }

  // Policies
  getPolicies(): Observable<{ policies: CrmPolicy[] }> {
    return this.http.get<{ policies: CrmPolicy[] }>(`${this.baseUrl}/policies`);
  }


  updatePolicyStatus(id: string, status: string): Observable<{ message: string }> {
    return this.http.patch<{ message: string }>(`${this.baseUrl}/policies/${id}/status`, { status });
  }

  // Claims
  getClaims(status?: string): Observable<{ claims: CrmClaim[] }> {
    const query = status ? `?status=${encodeURIComponent(status)}` : '';
    return this.http.get<{ claims: CrmClaim[] }>(`${this.baseUrl}/claims${query}`);
  }

  submitClaim(payload: {
    policyNumber: string;
    fullName: string;
    email: string;
    phone: string;
    claimType: string;
    incidentDate: string;
    description: string;
  }): Observable<{ message: string; claimId: string }> {
    return this.http.post<{ message: string; claimId: string }>(`${this.baseUrl}/claims`, payload);
  }

  updateClaimStatus(id: string, status: string, note?: string): Observable<{ message: string }> {
    return this.http.patch<{ message: string }>(`${this.baseUrl}/claims/${id}/status`, { status, note });
  }

  // Contacts / leads
  getContacts(status?: string): Observable<{ contacts: CrmContact[] }> {
    const query = status ? `?status=${encodeURIComponent(status)}` : '';
    return this.http.get<{ contacts: CrmContact[] }>(`${this.baseUrl}/contacts${query}`);
  }

  submitContact(payload: { name: string; email: string; subject: string; message: string }): Observable<{ message: string; contactId: string }> {
    return this.http.post<{ message: string; contactId: string }>(`${this.baseUrl}/contacts`, payload);
  }

  updateContactStatus(id: string, status: string): Observable<{ message: string }> {
    return this.http.patch<{ message: string }>(`${this.baseUrl}/contacts/${id}/status`, { status });
  }

  // Premi quotes / historical CRM
  submitQuote(payload: { destination: string; departDate?: string; returnDate?: string; participants?: string }): Observable<{ message: string; quoteId: string }> {
    return this.http.post<{ message: string; quoteId: string }>(`${this.baseUrl}/quotes`, payload);
  }
}
