import type { DesignTask, TaskVariantReq, TaskVariantRes } from "@/types";
import api from "./axios";

const BASE_URL = '/api/tasks';

export const getAllTasks = () =>
  api.get<DesignTask[]>(BASE_URL);

export const addTask = (name: string) =>
  api.post<DesignTask>(BASE_URL, { name });

export const updateTaskState = (uuid: string) =>
  api.patch<DesignTask>(`${BASE_URL}/${uuid}/state`);

export const findByDesignTaskUuid = (uuid: string) =>
  api.get<TaskVariantRes[]>(`${BASE_URL}/${uuid}/variants`);

export const addVariant = (data: TaskVariantReq) =>
  api.post<TaskVariantRes>(`${BASE_URL}/variants`, data);

export const updateVariantState = (uuid: string) =>
  api.patch<TaskVariantRes>(`${BASE_URL}/variants/${uuid}/state`);

export const updateVariant = (uuid: string, data: TaskVariantReq) =>
  api.put<TaskVariantRes>(`${BASE_URL}/variants/${uuid}`, data);