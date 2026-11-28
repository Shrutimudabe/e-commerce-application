
import axios from "axios";

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;

    if (typeof data === "string") return data;

    if (data?.detail) return data.detail;
    if (data?.message) return data.message;
    if (data?.error) return data.error;

    if (error.response?.status === 409) {
      return "This email is already registered.";
    }

    if (error.response?.status === 401) {
      return "Invalid email or password.";
    }

    if (error.response?.status === 400) {
      return "Please check the information you entered.";
    }

    if (!error.response) {
      return "Unable to connect to the server. Please try again.";
    }
  }

  return "Something went wrong. Please try again.";
}
