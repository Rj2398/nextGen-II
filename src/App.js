import React, {useEffect, useRef, useState} from 'react';
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
import {Provider, useDispatch, useSelector} from 'react-redux';
import {View, LogBox} from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import store from './store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {setUserInfo, setUserType} from './store/slices/userSlice';
import {KEYS} from './config/constant';
import {POSTHOG_API_KEY, POSTHOG_HOST, STRIPE_PUBLISHABLE_KEY} from '@env';

import Routes from './routes/Index';
import NoInternet from './views/components/Nointernet';
import './config/i18n';
import {StripeProvider} from '@stripe/stripe-react-native';
import PostHogConfig from './postHog/PostHogProvider';
const queryClient = new QueryClient();

const AppComponent = () => {
  const dispatch = useDispatch();
  const {useTypeStore, userInfo} = useSelector(({user}) => user);

  LogBox.ignoreAllLogs(true);

  const navigationRef = useRef();
  const isReadyRef = useRef();

  // NOTE: I've removed the separate subscribeToConnectivity function
  // as the logic is fully contained and cleaned up in the main useEffect.

  const [internetConnectivity, setInternetActivity] = useState(true);

  useEffect(() => {
    const loadUserType = async () => {
      const userType = await AsyncStorage.getItem('UserTypeSet');
      if (userType) {
        dispatch(setUserType(userType));
      }
    };

    loadUserType();
  }, [dispatch]);

  // ⚠️ Best Practice Improvement: Combined async logic into a dedicated useEffect hook.
  useEffect(() => {
    let isMounted = true;

    // --- NetInfo Subscription and Cleanup ---
    const unsubscribeNetInfo = NetInfo.addEventListener(state => {
      // Only update state if the component is mounted
      if (isMounted) {
        setInternetActivity(state.isConnected ?? true);
      }
    });

    // --- AsyncStorage Fetch ---
    const fetchUserData = async () => {
      try {
        const userInfo = JSON.parse(await AsyncStorage.getItem(KEYS.USER_INFO));
        if (userInfo && isMounted) {
          dispatch(setUserInfo(userInfo));
        }
      } catch (error) {
        console.error('Error in getting USER_INFO', error);
      }
    };

    fetchUserData();

    // --- Cleanup Function ---
    return () => {
      isMounted = false; // Prevent state updates after unmount
      unsubscribeNetInfo(); // Clean up the NetInfo listener
    };
  }, [dispatch]);

  return (
    <View style={{flex: 1}}>
      <Routes navigationRef={navigationRef} isReadyRef={isReadyRef} />
      {!internetConnectivity && <NoInternet resetToSplashScreen={() => {}} />}
    </View>
  );
};

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <Provider store={store}>
        <StripeProvider
          publishableKey={STRIPE_PUBLISHABLE_KEY}
          merchantIdentifier="merchant.com.yourapp" // iOS only
        >
          <PostHogConfig apiKey={POSTHOG_API_KEY} host={POSTHOG_HOST}>
            <AppComponent />
          </PostHogConfig>
        </StripeProvider>
      </Provider>
    </QueryClientProvider>
  );
};

export default App;
