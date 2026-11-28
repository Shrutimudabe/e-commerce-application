
export interface Address {
  id: number;
  street: string;
  city: string;
  state: string;
  zip: string;
  isDefault: boolean;
  userId?: number;
}

export interface AddressRequest {
  street: string;
  city: string;
  state: string;
  zip: string;
  isDefault: boolean;
}
