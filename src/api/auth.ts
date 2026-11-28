import type { AuthRes, UserReq } from "@/types";
import api from "./axios";

const BASE_URL = '/api/auth';

export const login = (data: UserReq) =>
  api.post<AuthRes>(`${BASE_URL}/login`, data);

export const validateRefreshToken = (refreshToken: string) =>
  api.post<AuthRes>(`${BASE_URL}/refresh`, { params: { refreshToken } });

export const logout = (refreshToken: string) =>
  api.post<void>(`${BASE_URL}/logout`, null, { params: { refreshToken } });