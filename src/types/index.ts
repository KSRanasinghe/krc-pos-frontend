// Shape of Spring Data's Page<T> JSON response - only the fields we actually use
export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number; // current page, 0-indexed
  size: number;
  first: boolean;
  last: boolean;
}

export * from './auth';
export * from './customer';
export * from './dashboard';
export * from './invoice';
export * from './order';
export * from './payment';
export * from './task';