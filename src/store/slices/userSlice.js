import {createSlice} from '@reduxjs/toolkit';

import AsyncStorage from '@react-native-async-storage/async-storage';
import {KEYS} from '../../config/constant';

const initialState = {
  userInfo: null,
  useTypeStore: null,
  userDashboardModal: false,
  createdDepartment: null,
  hasPaymentStatus: false,
};

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUserInfo: (state, action) => {
      state.userInfo = action.payload;
      // if (!state?.userInfo?.token || !state?.token) {
      //   AsyncStorage.removeItem(KEYS.USER_INFO);
      // }
    },
    sethasPaymentMethod: (state, action) => {
      state.hasPaymentStatus = action.payload;
    },

    updateUserEmail: (state, action) => {
      if (!state.userInfo) return;

      if (!state.userInfo.user) {
        state.userInfo.user = {};
      }

      state.userInfo.user.email = action.payload;
    },
    updateUserFirstName: (state, action) => {
      if (!state.userInfo) return;

      if (!state.userInfo.user) {
        state.userInfo.user = {};
      }

      state.userInfo.user.firstName = action.payload;
    },
    updateUserLastName: (state, action) => {
      if (!state.userInfo) return;

      if (!state.userInfo.user) {
        state.userInfo.user = {};
      }

      state.userInfo.user.lastName = action.payload;
    },
    updateUserImage: (state, action) => {
      if (!state.userInfo) return;

      if (!state.userInfo.user) {
        state.userInfo.user = {};
      }

      state.userInfo.user.profileImageUrl = action.payload;
    },
    setUserType: (state, action) => {
      state.useTypeStore = action.payload;
    },
    setUserDashboardModalToggle: (state, action) => {
      state.userDashboardModal = action.payload;
    },
    setCreatedDepartment: (state, action) => {
      state.createdDepartment = action.payload;
    },

    // ------------------------------------
    // UPDATE ONLY TOKENS (REFRESH)
    // ------------------------------------
    setTokens: (state, action) => {
      const {accessToken, refreshToken} = action.payload || {};

      if (!state.userInfo) {
        // If userInfo is not yet set, initialize it
        state.userInfo = {};
      }

      if (accessToken) {
        state.userInfo.accessToken = accessToken;
      }

      if (refreshToken) {
        state.userInfo.refreshToken = refreshToken;
      }
    },

    clearUser: state => {
      state.userInfo = null;
      state.firstTimeUser = null;
      state.storeEmailOrOtp = null;
      AsyncStorage.removeItem(KEYS.USER_INFO);
      AsyncStorage.removeItem('UserTypeSet');
    },
  },
});

export const {
  setUserInfo,
  updateUserEmail,
  updateUserFirstName,
  updateUserLastName,
  updateUserImage,
  clearUser,
  setUserType,
  setUserDashboardModalToggle,
  setCreatedDepartment,
  sethasPaymentMethod,
  setTokens,
} = userSlice.actions;

export default userSlice.reducer;
