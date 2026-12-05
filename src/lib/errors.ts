import axios from "axios";

// Backend errors come back either as a plain string (BadRequestException,
// ResourceNotFoundException, UnauthorizedException, BadCredentialsException)
// or as a field->message map (bean validation failures). Surface whichever
// one the user actually hit instead of a generic toast.
export function getErrorMessage(error: unknown, fallback = "Something went wrong."): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;

    if (typeof data === "string" && data.trim()) {
      return data;
    }

    if (data && typeof data === "object") {
      const messages = Object.values(data).filter((v): v is string => typeof v === "string");
      if (messages.length) {
        return messages.join(" ");
      }
    }
  }

  return fallback;
}
