export type ApiResponse<T> = {
  data: T;
  message?: string;
};

export type GenericResponse = {
  message: string;
};

export type PagedResponse<T> = {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
};

export type PageQuery = {
  page?: number;
  pageSize?: number;
};
