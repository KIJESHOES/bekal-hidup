export type PolicyStatus = 'pending' | 'active' | 'expired' | 'cancelled';
export type ClaimStatus = 'baru' | 'diverifikasi' | 'diproses' | 'disetujui' | 'ditolak' | 'selesai';
export type ContactStatus = 'baru' | 'ditindaklanjuti' | 'selesai';

export interface CrmPolicy {
  id: string;
  policy_number?: string | null;
  user_id: string;
  product_slug: string;
  product_name: string;
  plan_code?: string | null;
  plan_name?: string | null;
  price_paid: string;
  destination: string | null;
  start_date: string | null;
  end_date: string | null;
  status: PolicyStatus;
  created_at: string;
  updated_at: string;
  customer_name?: string;
  customer_email?: string;
}

export interface CrmClaim {
  id: string;
  user_id: string | null;
  policy_id: string | null;
  policy_number: string;
  full_name: string;
  email: string;
  phone: string;
  claim_type: string;
  incident_date: string;
  description: string;
  status: ClaimStatus;
  assigned_to: string | null;
  created_at: string;
  updated_at: string;
}

export interface CrmContact {
  id: string;
  user_id: string | null;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: ContactStatus;
  assigned_to: string | null;
  created_at: string;
  updated_at: string;
}

export interface CrmCustomer {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  avatarUrl: string | null;
  role: string;
  status: 'active' | 'inactive';
  gender?: string | null;
  birthDate?: string | null;
  maritalStatus?: string | null;
  identityNumber?: string | null;
  address?: string | null;
  city?: string | null;
  postalCode?: string | null;
  profileComplete?: boolean;
  createdAt: string;
}

export interface DashboardStats {
  totals: {
    customers: number;
    policies: number;
    activePolicies: number;
    claims: number;
    openClaims: number;
    newLeads: number;
    quotes: number;
    payments: number;
    paidPayments: number;
    pendingPayments: number;
    revenue: number;
  };
  claimsByStatus: { status: ClaimStatus; count: number }[];
  policiesByProduct: { product_slug: string; product_name: string; count: number }[];
  recentClaims: { id: string; full_name: string; claim_type: string; status: ClaimStatus; created_at: string }[];
  recentLeads: { id: string; name: string; subject: string; status: ContactStatus; created_at: string }[];
  recentPayments: {
    id: string;
    order_id: string;
    product_name: string;
    amount: number;
    status: string;
    payment_type: string | null;
    created_at: string;
    customer_name?: string;
    customer_email?: string;
  }[];
}
