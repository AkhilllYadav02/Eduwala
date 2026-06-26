declare global {
  interface Window {
    clarity?: (...args: any[]) => void;
  }
}

/**
 * Identifies the user in Microsoft Clarity.
 * @param userId - Unique identifier for the user
 * @param email - User's email
 * @param name - User's display name
 * @param additionalProps - Custom key-value pairs (e.g., user role, institution)
 */
export const identifyUser = (
  userId: string,
  email?: string,
  name?: string,
  additionalProps?: Record<string, string>
) => {
  if (typeof window !== "undefined") {
    const clarity = window.clarity;
    if (clarity) {
      // standard clarity identify call: clarity("identify", userId, sessionId, pageId, friendlyName)
      clarity("identify", userId, undefined, undefined, name || email || userId);
      
      if (email) {
        clarity("set", "email", email);
      }
      
      if (additionalProps) {
        Object.entries(additionalProps).forEach(([key, val]) => {
          if (val !== undefined && val !== null) {
            clarity("set", key, String(val));
          }
        });
      }
    }
  }
};

/**
 * Tracks a custom event in Microsoft Clarity.
 * @param eventName - Name of the custom event
 */
export const trackEvent = (eventName: string) => {
  if (typeof window !== "undefined") {
    const clarity = window.clarity;
    if (clarity) {
      clarity("event", eventName);
    }
  }
};
