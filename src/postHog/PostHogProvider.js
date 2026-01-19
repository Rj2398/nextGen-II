import React, {useEffect, useState} from 'react';
import PostHog, {PostHogProvider} from 'posthog-react-native';

// 1. Create a variable outside the component to hold the instance
let posthogInstance = null;

const PostHogConfig = ({children, apiKey, host}) => {
  const [initialized, setInitialized] = useState(false);

  // 2. Initialize only once
  if (!posthogInstance && apiKey && host) {
    posthogInstance = new PostHog(apiKey, {
      host,
      autocapture: false,
    });
  }

  // 3. Optional: A logic check to ensure it's ready
  useEffect(() => {
    if (posthogInstance) {
      setInitialized(true);
    }
  }, []);

  if (!posthogInstance) {
    return children;
  }

  return <PostHogProvider client={posthogInstance}>{children}</PostHogProvider>;
};

// 4. Export the instance so you can use it in Redux/non-component files
export {posthogInstance as posthog};
export default PostHogConfig;
