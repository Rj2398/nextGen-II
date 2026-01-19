import {usePostHog} from 'posthog-react-native';
import {useEffect, useState} from 'react';

export const useAppFlags = () => {
  const posthog = usePostHog();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!posthog) return;

    // 1. If flags are already available in the client, mark as ready
    // We check if the internal flags object has keys
    if (posthog.getFlags() && posthog.getFlags().length > 0) {
      setReady(true);
    }

    // 2. Subscribe to updates (this fires when flags are fetched from the server)
    const unsubscribe = posthog.onFeatureFlags(() => {
      setReady(true);
    });

    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, [posthog]);

  const isFeatureEnabled = flag => {
    if (!posthog) return false;
    return !!posthog.isFeatureEnabled(flag);
  };

  return {isFeatureEnabled, ready};
};
