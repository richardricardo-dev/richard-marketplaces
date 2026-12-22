export interface Listing {
  id: string;
  title: string;
  description: string | null;
  price: number;
  category: string;
  seller_email: string;
  image_url: string | null;
  location: string;
  status?: "available" | "sold" | string;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  listing_id: string;
  buyer_email: string;
  seller_email: string;
  message: string;
  created_at: string;
}

export interface Seller {
  email: string;
  stripe_account_id: string;
  charges_enabled: boolean;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  listing_id: string | null;
  listing_title: string | null;
  category: string | null;
  buyer_email: string | null;
  seller_email: string;
  stripe_account_id: string | null;
  stripe_session_id: string | null;
  amount: number;
  platform_fee: number;
  status: string;
  created_at: string;
}

export interface ListingPreviewData {
  title: string;
  price: number | string;
  category: string;
  location: string;
  seller_email: string;
  description: string;
  image_url: string | null;
  created_at?: string;
}
