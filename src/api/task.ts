import type { DesignTask, TaskVariant } from "@/types";
import api from "./axios";

const BASE_URL = '/api/tasks';

export const getAllTasks = () =>
  api.get<DesignTask[]>(BASE_URL);

export const addTask = (data: DesignTask) =>
  api.post<DesignTask>(BASE_URL, data);

export const updateTaskState = (uuid: string) =>
  api.patch<DesignTask>(`${BASE_URL}/${uuid}/state`);

export const findByDesignTaskUuid = (uuid: string) =>
  api.get<TaskVariant[]>(`${BASE_URL}/${uuid}/variants`);

export const addVariant = (data: TaskVariant) =>
  api.post<TaskVariant>(`${BASE_URL}/variants`, data);

export const updateVariantState = (uuid: string) =>
  api.patch<TaskVariant>(`${BASE_URL}/variants/${uuid}/state`);

export const updateVariant = (uuid: string, data: TaskVariant) =>
  api.put<TaskVariant>(`${BASE_URL}/variants/${uuid}`, data);