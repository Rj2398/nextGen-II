import { useToast } from "react-native-toast-notifications";
import { showErrorToast } from "../config/Toast";

export const handleApiError = (error,toast) => {
  const message =
    error?.response?.data?.message || 
    error?.message || 
    'Something went wrong';

    console.log('API ERROR:', message);

  // Global Toast Trigger
  showErrorToast(toast, message)
  return message;
};