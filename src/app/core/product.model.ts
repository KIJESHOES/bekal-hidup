export interface ProductHighlight {
  icon: string;
  label: string;
  value: string;
}

export interface CoverageRow {
  kategori: string;
  manfaat: string;
  nilai: string;
}

export interface ProductPlan {
  code: string;
  name: string;
  price: string;
  priceAmount: number;
  period: string;
  benefits: string[];
}

export interface Product {
  slug: string;
  variant: string;
  name: string;
  tagline: string;
  price: string;
  priceAmount: number;
  period: string;
  highlight: string;
  emoji: string;
  badge: string;
  color: string;
  textLight: boolean;
  features: string[];
  plans?: ProductPlan[];

  headline: string;
  description: string;
  targetUser: string;
  duration: string;
  highlights: ProductHighlight[];
  coverageDetails: CoverageRow[];
  pros: string[];
  syarat: string[];
}

export interface ComparisonRow {
  fitur: string;
  pandai: string;
  sehat: string;
  xpress: string;
  bunda: string;
}
