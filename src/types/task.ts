export interface DesignTask {
  uuid: string;
  name: string;
  isActive: boolean;
}

export interface TaskVariantReq {
  label: string;
  price: number;
  taskUuid: string;
}

export interface TaskVariantRes {
  uuid: string;
  label: string;
  price: number;
  taskUuid: string;
  isActive: boolean;
}