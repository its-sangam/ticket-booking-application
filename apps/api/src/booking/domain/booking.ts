export interface Customer {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  remarks?: string;
}

export interface Tier {
  id: string;
  title: string;
  currency: string;
  unitMinor: number;
  capacity: number;
  sold: number;
}

export interface BookingRecord {
  id: string;
  status: string;
  totalMinor: number;
  currency: string;
  requestHash: string;
  paymentReference: string;
}
