import type { DashboardRes } from "@/types";
import api from "./axios";

const BASE_URL = '/api/dashboard';

export const getDashboard = () =>
  api.get<DashboardRes>(BASE_URL);