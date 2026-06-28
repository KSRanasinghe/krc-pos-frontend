export interface DesignTask {
  uuid: string;
  name: string;
  isActive: boolean;
}

export interface TaskVariant {
  uuid: string;
  label: string;
  price: number;
  taskUuid: string;
  isActive: boolean;
}