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
  walletBalance: number;
  due: number;
}