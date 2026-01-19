import {useMutation, useQueryClient, useQuery} from '@tanstack/react-query';
import {useState} from 'react';
import {api} from '../../utils/api';
import {showErrorToast} from '../../config/Toast';
import {useToast} from 'react-native-toast-notifications';
const POST_ENDPOINT = 'api/v1/User/Posts';

export default function useUserPosts({SearchTerm = ''} = {}) {
  const [manualLoading, setManualLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [status, setStatus] = useState('all');
  const [includeOnly, setIncludeOnly] = useState('');
  const [academiaid, setAcademiaid] = useState('');
  const [deptId, setdeptId] = useState('');
  const [pageName, setPageName] = useState('User_Landing_Page');
  const [selectedPostId, setSelectedPostId] = useState(null);

  const queryClient = useQueryClient();
  const toast = useToast();

  // Posts List Query (Dynamic Pagination)
  const postsListQuery = useQuery({
    queryKey: [
      page,
      pageSize,
      includeOnly,
      status,
      pageName,
      academiaid,
      deptId,
    ],
    queryFn: async () => {
      try {
        setManualLoading(true);
        const payload = {
          status: status,
          IncludeOnly: includeOnly,
          academiaid: academiaid,
          depatmentid: deptId,
        };
        // console.log("$$$$$$$$$", payload, pageName);
        const response = await api.get(POST_ENDPOINT, {
          params: {
            PageName: pageName,
            Page: page,
            PageSize: pageSize,
            FieldQuery: payload,
          },
        });
        // console.log('$$$$$$$$$', response.data.data);
        return response.data.data;
      } catch (error) {
        console.error('Posts List API error:', error);
        const msg =
          error?.response?.data?.message ||
          error.message ||
          'Error fetching posts list';
        throw new Error(msg);
      } finally {
        setManualLoading(false);
      }
    },
    keepPreviousData: true,
    staleTime: 1000 * 60 * 5,
    cacheTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
  });

  //Like Post
  const {mutateAsync: likePost} = useMutation({
    mutationFn: async postId => {
      try {
        setManualLoading(true);
        // Endpoint: api/v1/Posts/{id}/archive
        const response = await api.post(`${POST_ENDPOINT}/${postId}/like`);
        console.log('&&&&&&&&', response.data);
        return response.data;
      } catch (error) {
        // console.error("LIke API error:", error);
        const msg =
          error?.response?.data?.message ||
          error.message ||
          'Error archiving post';
        throw new Error(msg);
      } finally {
        setManualLoading(false);
      }
    },
    onSuccess: () => {
      // 🔥 Refresh the list so the archived post disappears or updates status
      queryClient.invalidateQueries({
        queryKey: [
          page,
          pageSize,
          includeOnly,
          status,
          pageName,
          academiaid,
          deptId,
        ],
      });
    },
  });

  //UnLike Post
  const {mutateAsync: unlikePost} = useMutation({
    mutationFn: async postId => {
      try {
        setManualLoading(true);
        // Endpoint: api/v1/Posts/{id}/archive
        const response = await api.delete(`${LIKE_ENDPOINT}/${postId}/like`);
        return response.data;
      } catch (error) {
        console.error('Unlike API error:', error);
        const msg =
          error?.response?.data?.message ||
          error.message ||
          'Error unliking post';
        throw new Error(msg);
      } finally {
        setManualLoading(false);
      }
    },
    onSuccess: () => {
      // 🔥 Refresh the list so the archived post disappears or updates status
      queryClient.invalidateQueries({
        queryKey: [
          page,
          pageSize,
          includeOnly,
          status,
          pageName,
          academiaid,
          deptId,
        ],
      });
    },
  });

  // =========================
  // Comments Section
  // =========================
  const commentsQuery = useQuery({
    queryKey: ['comments', selectedPostId], // key me postId rakho
    enabled: !!selectedPostId, // initially disabled
    queryFn: async () => {
      if (!selectedPostId) return [];
      console.log('shrawan', selectedPostId);
      try {
        setManualLoading(true);
        const response = await api.get(
          `${POST_ENDPOINT}/${selectedPostId}/comments`,
        );
        return response.data || [];
      } catch (error) {
        console.error('Comments API error:', error);
        const msg =
          error?.response?.data?.message ||
          error.message ||
          'Error fetching comments';
        throw new Error(msg);
      } finally {
        setManualLoading(false);
      }
    },
    staleTime: 1000 * 60 * 5,
    cacheTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
  });

  // Add Comment
  // =========================
  const {mutateAsync: addComment} = useMutation({
    mutationFn: async ({postId, content}) => {
      if (!postId) throw new Error('PostId is required');
      console.log('shrawan', postId);
      const formData = new FormData();
      formData.append('Content', content);
      try {
        setManualLoading(true);
        const response = await api.post(
          `${POST_ENDPOINT}/${postId}/comments`,
          formData,
        );
        return response.data;
      } catch (error) {
        const msg =
          error?.response?.data?.message ||
          error.message ||
          'Error adding comment';
        //   console.error("Add Comment API error:", msg);
        throw new Error(msg);
      } finally {
        setManualLoading(false);
      }
    },
    onSuccess: (_, variables) => {
      // 🔥 comment add hone ke baad comments refresh
      queryClient.invalidateQueries({
        queryKey: ['comments', variables.postId],
      });
    },
  });

  //Search Post
  const postsSearchQuery = useQuery({
    queryKey: [SearchTerm],
    enabled: SearchTerm.length > 0,
    queryFn: async () => {
      try {
        setManualLoading(true);
        const payload = {
          status: status,
          IncludeOnly: includeOnly,
          academiaid: academiaid,
          depatmentid: deptId,
        };
        console.log('shrawan', payload);
        const response = await api.get(POST_ENDPOINT, {
          params: {
            PageName: pageName,
            Page: page,
            PageSize: pageSize,
            FieldQuery: payload,
          },
        });
        console.log('shrawan', response.data.data);
        return response.data.data;
      } catch (error) {
        console.error('Posts List API error:', error);
        const msg =
          error?.response?.data?.message ||
          error.message ||
          'Error fetching posts list';
        throw new Error(msg);
      } finally {
        setManualLoading(false);
      }
    },
    staleTime: 1000 * 60 * 5,
    cacheTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
  });

  //  Department Query
  const departmentQuery = useQuery({
    queryKey: ['departments_list'],
    queryFn: async () => {
      try {
        setManualLoading(true);
        const response = await api.get(`${POST_ENDPOINT}/departments`);
        return response.data.data;
      } catch (error) {
        console.error('Department API error:', error);
        const msg =
          error?.response?.data?.message ||
          error.message ||
          'Error fetching departments';
        throw new Error(msg);
      } finally {
        setManualLoading(false);
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minute
    cacheTime: 1000 * 60 * 10, // 10 minutes
    refetchOnWindowFocus: false,
  });

  return {
    isLoadingupdate: manualLoading,
    postsListQuery,
    postsSearchQuery,
    departmentQuery,
    likePost,
    unlikePost,
    commentsQuery,
    setSelectedPostId,
    addComment,
    // pagination controls
    page,
    setPage,
    pageSize,
    setPageSize,
    status,
    setStatus,
    includeOnly,
    setIncludeOnly,
    pageName,
    setPageName,
    academiaid,
    deptId,
    setAcademiaid,
    setdeptId,
  };
}
