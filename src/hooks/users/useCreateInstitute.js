import {useDispatch} from 'react-redux';
import {useMutation} from '@tanstack/react-query';
import {clearUser, setUserInfo} from '../store/slices/userSlice';

import AsyncStorage from '@react-native-async-storage/async-storage';

import {KEYS} from '../config/constant';
import {useState} from 'react';
import {api} from '../../utils/api';

export default function useCreateInstitute() {
  const dispatch = useDispatch();

  const [manualLoading, setManualLoading] = useState(false);

  const {mutateAsync: addNewInstitute} = useMutation({
    mutationKey: ['api/v1/User/AddNewInstitute', 'user'],
    mutationFn: async payload => {
      try {
        setManualLoading(true);
        const response = await api.post('api/v1/User/AddNewInstitute', payload);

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
  });
  //

  const {mutateAsync: deleteStudent} = useMutation({
    mutationKey: ['delete-student'],
    mutationFn: async studentId => {
      try {
        setManualLoading(true);

        const {data} = await api.delete(`api/v1/User/students/${studentId}`);

        return {
          ...data,
          message: data?.message,
        };
      } catch (error) {
        const errorMessage =
          error?.response?.data?.message ||
          error.message ||
          'An unknown error occurred';

        throw new Error(errorMessage);
      } finally {
        setManualLoading(false);
      }
    },
  });

  //

  const {mutateAsync: deleteInstitute} = useMutation({
    mutationKey: ['delete-institute'],
    mutationFn: async InstituteId => {
      try {
        setManualLoading(true);

        const {data} = await api.delete(`api/v1/User/academias/${InstituteId}`);

        return {
          ...data,
          message: data?.message,
        };
      } catch (error) {
        const errorMessage =
          error?.response?.data?.message ||
          error.message ||
          'An unknown error occurred';

        throw new Error(errorMessage);
      } finally {
        setManualLoading(false);
      }
    },
  });

  const isLoading = manualLoading;
  return {
    addNewInstitute,
    isLoading,
    deleteStudent,
    deleteInstitute,
  };
}
