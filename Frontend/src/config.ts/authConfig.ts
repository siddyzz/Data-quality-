import type { Configuration } from "@azure/msal-browser";
 
const msalConfig: Configuration = {
  auth: {
    clientId: import.meta.env.VITE_MSAL_CLIENT_ID as string,
    authority: import.meta.env.VITE_MSAL_AUTHORITY as string,
    redirectUri: import.meta.env.VITE_MSAL_REDIRECT_URI as string,

  },
  cache: {
    cacheLocation: "localStorage",
    storeAuthStateInCookie: false,
  }
};
 
export default msalConfig;
 
 