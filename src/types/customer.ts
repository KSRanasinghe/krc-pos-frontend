export interface CustomerReq {
  name: string;
  phone: string;
  note: string;
}

export interface CustomerRes {
  uuid: string;
  name: string;
  phone: string;
  note: string;
  walletBalance:number;
}

//how much a customer still owes across all their unpaid/partial invoices
export interface CustomerDueRes {
  totalDue: number;
}