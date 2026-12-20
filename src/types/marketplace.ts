export interface Listing {
  id: string;
  title: string;
  description: string | null;
  price: number;
  category: string;
  seller_email: string;
  image_url: string | null;
  location: string;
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
