import {useQuery} from '@tanstack/react-query';
import {api} from '../utils/api';
import {useState} from 'react';
import {useDispatch} from 'react-redux';

export default function useGet(
  academia_id,
  fieldQuery = {},
  page = 1,
  selectedTab,
) {
  const dispatch = useDispatch();
  const {data: getDepartmantList, isLoading: loadigDepartmentList} = useQuery({
    queryKey: ['Department?Dropdown=true&AcademiaId', 'user', academia_id],
    queryFn: async () => {
      try {
        console.log(academia_id, 'details!!!!!!!');
        const response = await api.get(
          `api/v1/Department?Dropdown=true&AcademiaId=${academia_id}`,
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
    enabled: !!academia_id,
  });
  //

  const {data: getGradeList, isLoading: loadingGradeList} = useQuery({
    queryKey: [
      'api/v1/Department?Dropdown=true&FieldQuery',
      'user',
      academia_id,
    ],
    queryFn: async () => {
      try {
        console.log(academia_id, 'details!!!!!!!');
        const response = await api.get(
          `api/v1/Department?Dropdown=true&FieldQuery=${encodeURIComponent(
            JSON.stringify({academiaId: academia_id}),
          )}`,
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
    enabled: !!academia_id,
  });

  const {data: getRoles, isLoading: loadingRoles} = useQuery({
    queryKey: ['api/RoleManagement/roles ', 'user', academia_id],
    queryFn: async () => {
      try {
        console.log(academia_id, 'data111');
        const response = await api.get(`api/v1/RoleManagement/roles`);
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
  });
  //

  //
  const {data: getDepartments, isLoading: loadingDepartments} = useQuery({
    queryKey: ['Department?AcademiaId= ', academia_id],
    queryFn: async () => {
      try {
        console.log(academia_id, 'data111');
        const response = await api.get(
          `api/v1/Department?AcademiaId=${academia_id}`,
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
    enabled: !!academia_id,
  });

  //search advancd

  const {
    data: searchAdvanceDepartment,
    isLoading: loadingSearchAdvanceDepartment,
    refetch: refetchDepartments,
  } = useQuery({
    queryKey: ['DepartmentSearch', academia_id, fieldQuery],
    queryFn: async () => {
      try {
        // Build final query object
        const finalQuery = {
          academiaId: academia_id,
          ...fieldQuery, // optional filters
        };

        const encodedQuery = encodeURIComponent(JSON.stringify(finalQuery));

        const response = await api.get(
          `api/v1/Department?FieldQuery=${encodedQuery}`,
        );

        return response?.data?.data;
      } catch (error) {
        const errorMessage =
          error?.response?.data?.message ||
          error?.message ||
          'An unknown error occurred';

        if (error?.response?.data?.message === 'Unauthenticated.') {
          LogoutError();
        }

        throw new Error(errorMessage);
      }
    },
    enabled: !!academia_id,
    staleTime: 0,
    cacheTime: 0,
    keepPreviousData: false,
    refetchOnMount: true,
  });

  //

  const {data: getTeams, isLoading: teamLoading} = useQuery({
    queryKey: ['cademiaStaff?PageName=Teams_Search&AcademiaId', academia_id],
    queryFn: async () => {
      try {
        const response = await api.get(
          `api/v1/AcademiaStaff?PageName=Teams_Search&AcademiaId=${academia_id}&Page=1&PageSize=5`,
        );
        const {data} = response;

        console.log(data?.data, 'filter by all');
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
    enabled: !!academia_id,
  });
  //

  //

  const {data: FliterData, isLoading: loadingFilter} = useQuery({
    queryKey: ['DepartmentSearch', academia_id, fieldQuery],
    queryFn: async () => {
      try {
        // Build final query object
        // const finalQuery = {
        //   ...fieldQuery,
        // };

        // const encodedQuery = encodeURIComponent(JSON.stringify(finalQuery));

        const encodedQuery = encodeURIComponent(JSON.stringify(fieldQuery));

        const response = await api.get(
          `api/v1/AcademiaStaff?PageName=Teams_Search&AcademiaId=${academia_id}&FieldQuery=${encodedQuery}`,
        );
        console.log(response?.data?.data, 'filter by tabs');

        return response?.data?.data;
      } catch (error) {
        const errorMessage =
          error?.response?.data?.message ||
          error?.message ||
          'An unknown error occurred';

        if (error?.response?.data?.message === 'Unauthenticated.') {
          LogoutError();
        }

        throw new Error(errorMessage);
      }
    },
    enabled: !!academia_id,
    staleTime: 1000 * 60 * 5,
    cacheTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
  });
  const {
    data: FilterBySearch,
    isLoading: searchLoading,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: ['FilterBySearch', academia_id, fieldQuery, page, selectedTab],
    queryFn: async () => {
      try {
        const {status, general_search} = fieldQuery || {};

        const finalQuery = {
          general_search: general_search || '',
          tag: selectedTab.toLowerCase(),
        };

        const encodedQuery = encodeURIComponent(JSON.stringify(finalQuery));

        // console.log(searchQuery, 'filter by search params');

        const response = await api.get(
          `api/v1/AcademiaStaff?PageName=Teams_Search&AcademiaId=${academia_id}&FieldQuery=${encodedQuery}&Page=${page}&PageSize=6`,
        );
        console.log(response?.data?.data, 'filter by search');
        return response?.data?.data;
      } catch (error) {
        const errorMessage =
          error?.response?.data?.message ||
          error?.message ||
          'An unknown error occurred';

        if (error?.response?.data?.message === 'Unauthenticated.') {
          LogoutError();
        }

        throw new Error(errorMessage);
      }
    },
    enabled: !!academia_id,
    staleTime: 1000 * 60 * 5,
    cacheTime: 1000 * 60 * 10,
    keepPreviousData: true,
    refetchOnMount: true,
  });
  //
  return {
    getDepartmantList,
    loadigDepartmentList,
    getDepartments,
    loadingDepartments,
    searchAdvanceDepartment,
    loadingSearchAdvanceDepartment,
    getTeams,
    teamLoading,
    FliterData,
    loadingFilter,
    FilterBySearch,
    searchLoading,
    getRoles,
    isFetching,
    refetch,
    refetchDepartments,
    getGradeList,
    loadingGradeList,
  };
}
