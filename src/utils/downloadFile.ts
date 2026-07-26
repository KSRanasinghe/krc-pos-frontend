import type { AxiosResponse } from "axios";

export const downloadFile = (response: AxiosResponse, fallbackName: string) => {
  const contentDisposition = response.headers['content-disposition'];
  console.log(contentDisposition);
  let filename = fallbackName;

  if (contentDisposition) {
    const match = contentDisposition.match(/filename=(.+)/);
    if (match) filename = match[1];
  }

  const blob = new Blob([response.data], { type: (response.headers['content-type'] as string) || 'application/pdf' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  window.URL.revokeObjectURL(url);
};