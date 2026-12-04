export interface UserReview {
  _id?: string;
  reviewer?:
    | { _id: string; name?: string; email?: string; role?: string }
    | string;
  rating: number;
  comment?: string;
}

export interface PopulatedUser {
  _id: string;
  name?: string;
  email?: string;
  role?: string;
  address?: string;
  phone?: string;
  balance?: number;
  successful?: number;
  reviews?: UserReview[];
  createdAt?: string;
}

export interface ChainNode {
  _id?: string;
  user: PopulatedUser | string;
  amount: number;
}

export interface ChainRecord {
  _id: string;
  productName: string;
  amount: number;
  chain: ChainNode[];
  createdAt: string;
}
