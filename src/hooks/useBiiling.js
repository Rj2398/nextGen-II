import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {api} from '../utils/api';
import {useState} from 'react';

const BILLING_ENDPOINT = 'api/v1/billing';

export default function useBiiling() {
  const queryClient = useQueryClient();

  const [manualLoading, setManualLoading] = useState(false);

  // ================= FETCH Subscription =================
  const query = useQuery({
    queryKey: ['Billing'],
    queryFn: async () => {
      try {
        setManualLoading(true);
        const response = await api.get(
          `${BILLING_ENDPOINT}/contract-subscription`,
        );
        return response.data.data;
      } catch (error) {
        console.log('API ERROR:', error);
        const msg =
          error?.response?.data?.message ||
          error.message ||
          'Error fetching billing';
        throw new Error(msg);
      } finally {
        setManualLoading(false);
      }
    },
    staleTime: 1000 * 60 * 5,
    cacheTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
  });

  // ================= setup-intent =================
  const setupIntentQuery = useQuery({
    queryKey: ['setup-intent'],
    queryFn: async () => {
      try {
        setManualLoading(true);
        const response = await api.post(`${BILLING_ENDPOINT}/setup-intent`);
        return response.data.data;
      } catch (error) {
        console.log('API ERROR:', error);
        const msg =
          error?.response?.data?.message ||
          error.message ||
          'Error fetching billing';
        throw new Error(msg);
      } finally {
        setManualLoading(false);
      }
    },
    enabled: false,
    staleTime: 1000 * 60 * 5,
    cacheTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
  });

  // ================= payment-method =================
  const getpaymentmethodQuery = useQuery({
    queryKey: ['payment-method'],
    queryFn: async () => {
      try {
        setManualLoading(true);
        const response = await api.get(`${BILLING_ENDPOINT}/payment-method`);
        return response.data.data;
      } catch (error) {
        console.log('API ERROR:', error);
        const msg =
          error?.response?.data?.message ||
          error.message ||
          'Error fetching billing';
        throw new Error(msg);
      } finally {
        setManualLoading(false);
      }
    },
    enabled: false,
    staleTime: 1000 * 60 * 5,
    cacheTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
  });

  // ================= set-default payment-method =================
  const {mutateAsync: setDefaultPaymentMethodMutation} = useMutation({
    mutationFn: async paymentMethodId => {
      try {
        setManualLoading(true);
        const response = await api.post(
          `${BILLING_ENDPOINT}/payment-method/${paymentMethodId}/set-default`,
        );
        return response.data;
      } catch (error) {
        console.log('API ERROR:', error);
        const msg =
          error?.response?.data?.message ||
          error.message ||
          'Error setting default payment method';
        throw new Error(msg);
      } finally {
        setManualLoading(false);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['payment-method']);
    },
  });

  const {mutateAsync: setDeletePaymentMethodMutation} = useMutation({
    mutationFn: async paymentMethodId => {
      try {
        setManualLoading(true);
        const response = await api.delete(
          `${BILLING_ENDPOINT}/payment-method/${paymentMethodId}`,
        );
        return response.data;
      } catch (error) {
        console.log('API ERROR:', error);
        const msg =
          error?.response?.data?.message ||
          error.message ||
          'Error setting default payment method';
        throw new Error(msg);
      } finally {
        setManualLoading(false);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['payment-method']);
    },
  });

  // ================= CENCEL PLAN =================
  const {mutateAsync: cencelPlan} = useMutation({
    mutationFn: async payload => {
      try {
        setManualLoading(true);
        const response = await api.post(
          `${BILLING_ENDPOINT}/cancel-subscription`,
          payload,
        );
        const {data} = response;
        return {
          ...data,
          message: data?.message,
        };
      } catch (error) {
        const errorMessage = error.message || 'An unknown error occurred';
        throw new Error(errorMessage);
      } finally {
        setManualLoading(false);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: ['Billing']});
    },
  });

  const isLoading =
    manualLoading ||
    query.isLoading ||
    setupIntentQuery.isFetching ||
    getpaymentmethodQuery.isFetching;

  return {
    ...query,
    callrefatchQuery: query.refetch,
    setupIntentData: setupIntentQuery.data,
    setupIntentError: setupIntentQuery.error,
    callSetupIntent: setupIntentQuery.refetch,
    getpaymentmethodQueryData: getpaymentmethodQuery.data,
    getpaymentmethodQueryError: getpaymentmethodQuery.error,
    callgetpaymentmethodQuery: getpaymentmethodQuery.refetch,
    setDeletePaymentMethodMutation,
    setDefaultPaymentMethodMutation,
    cencelPlan,

    isLoading,
  };
}
