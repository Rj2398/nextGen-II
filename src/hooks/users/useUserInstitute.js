import {useDispatch} from 'react-redux';
import {useQuery} from '@tanstack/react-query';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {useState} from 'react';
import {api} from '../../utils/api';
import {KEYS} from '../../config/constant';
import {setUserInfo} from '../../store/slices/userSlice';
import {useToast} from 'react-native-toast-notifications';
//
//

export default function useUserInstitute({
  page,
  pageSize,
  institute_search,
  fieldQuery = {},
} = {}) {
  const toast = useToast();
  const dispatch = useDispatch();
  const [manualLoading, setManualLoading] = useState(false);

  //

  const {
    data: getInstituteList,
    isFetching,
    isLoading: loadingInstitute,
    refetch: refetchInstitute,
  } = useQuery({
    queryKey: ['api/v1/Academia', 'user', page, pageSize, fieldQuery],
    queryFn: async () => {
      try {
        const response = await api.get(
          `api/v1/Academia?FieldQuery=${encodeURIComponent(
            JSON.stringify(fieldQuery),
          )}&Page=${page}&PageSize=${pageSize}`,
        );

        const {data} = response;
        return data.data;
      } catch (error) {
        const errorMessage =
          error?.response?.data?.message ||
          error.message ||
          'An unknown error occurred';

        if (error?.response?.data?.message === 'Unauthenticated.') {
          LogoutError();
        }

        toast.error(errorMessage);
        throw new Error(errorMessage);
      }
    },
    staleTime: 1000 * 60 * 5,
    cacheTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
    // enabled: !!academia_id,
  });
  //

  //

  const {
    data: getAssociateInstitutes,
    isLoading: loadingAssociateInstitutes,
    isFetching: fetchingAssociateInstitutes,
    refetch: refetchAssociateInstitutes,
  } = useQuery({
    queryKey: ['api/v1/User/academias', 'user', page, pageSize],
    queryFn: async () => {
      try {
        const response = await api.get(
          `api/v1/User/academias?Page=${page}&PageSize=${pageSize}`,
        );
        const {data} = response;
        return data.data;
      } catch (error) {
        const errorMessage =
          error?.response?.data?.message ||
          error.message ||
          'An unknown error occurred';

        if (error?.response?.data?.message === 'Unauthenticated.') {
          LogoutError();
        }

        toast.error(errorMessage);
        throw new Error(errorMessage);
      }
    },
    staleTime: 1000 * 60 * 5,
    cacheTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
    // enabled: !!academia_id,
  });
  //
  //

  const {
    data: getAssociateStudents,
    isLoading: loadingAssociateStudents,
    isFetching: fetchingAssociateStudents,
  } = useQuery({
    queryKey: ['api/v1/User/students'],
    queryFn: async () => {
      try {
        const response = await api.get(`api/v1/User/students`);
        const {data} = response;
        return data.data;
      } catch (error) {
        const errorMessage =
          error?.response?.data?.message ||
          error.message ||
          'An unknown error occurred';

        if (error?.response?.data?.message === 'Unauthenticated.') {
          LogoutError();
        }

        toast.error(errorMessage);
        throw new Error(errorMessage);
      }
    },
    staleTime: 1000 * 60 * 5,
    cacheTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
    // enabled: !!academia_id,
  });

  const {
    data: getStudentList,
    isFetching: fetchingStudentList,
    refetch: refetchStudentList,
  } = useQuery({
    queryKey: [
      'api/v1/User/students?FieldQuery',
      page,
      pageSize,
      institute_search,
    ],
    queryFn: async () => {
      try {
        console.log(institute_search, 'academyIdacademyId');
        const fieldQuery = encodeURIComponent(
          JSON.stringify({academia_id: institute_search}),
        );
        const response = await api.get(
          `api/v1/User/students?FieldQuery=${fieldQuery}&Page=${page}&PageSize=${pageSize}&PageName=Academia_Student_List`,
        );
        const {data} = response;
        return data.data;
      } catch (error) {
        const errorMessage =
          error?.response?.data?.message ||
          error.message ||
          'An unknown error occurred';

        if (error?.response?.data?.message === 'Unauthenticated.') {
          LogoutError();
        }

        toast.error(errorMessage);
        throw new Error(errorMessage);
      }
    },
    staleTime: 1000 * 60 * 5,
    cacheTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
    enabled: !!institute_search,
  });

  //
  const isLoading = manualLoading;
  return {
    getInstituteList,
    isLoading,
    isFetching,
    loadingInstitute,
    getAssociateInstitutes,
    loadingAssociateInstitutes,
    fetchingAssociateInstitutes,
    getAssociateStudents,
    loadingAssociateStudents,
    fetchingAssociateStudents,
    refetchInstitute,
    refetchAssociateInstitutes,
    getStudentList,
    fetchingStudentList,
    refetchStudentList,
  };
}
