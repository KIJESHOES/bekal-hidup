export type UserRole = 'customer' | 'admin';
export type Gender = 'male' | 'female';
export type MaritalStatus = 'single' | 'married' | 'divorced' | 'widowed';

export interface BeneficiaryProfile {
  id?: string;
  name: string;
  gender: Gender;
  birthDate: string;
  relationship: string;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  avatarUrl?: string | null;
  role: UserRole;
  status: 'active' | 'inactive';
  gender?: Gender | null;
  birthDate?: string | null;
  maritalStatus?: MaritalStatus | null;
  identityNumber?: string | null;
  address?: string | null;
  city?: string | null;
  postalCode?: string | null;
  consentMarketing?: boolean;
  profileComplete?: boolean;
  createdAt: string;
}

export interface CustomerProfile extends Omit<AppUser, 'role' | 'status' | 'createdAt'> {
  beneficiaries: BeneficiaryProfile[];
  missingFields: string[];
  profileComplete: boolean;
}

export interface AuthResponse {
  token: string;
  user: AppUser;
}
