import { ConfidentialClientApplication } from "@azure/msal-node";
import dotenv from "dotenv";

dotenv.config();

let cachedMsalInstance: ConfidentialClientApplication | null = null;

function createMsalInstance(): ConfidentialClientApplication {
  const missing: string[] = [];
  const clientId = process.env.AZURE_CLIENT_ID;
  const authority = process.env.AZURE_AUTHORITY;
  const clientSecret = process.env.AZURE_CLIENT_SECRET;

  if (!clientId) missing.push("AZURE_CLIENT_ID");
  if (!authority) missing.push("AZURE_AUTHORITY");
  if (!clientSecret) missing.push("AZURE_CLIENT_SECRET");

  if (missing.length > 0) {
    // Surface a clear error before MSAL throws
    throw new Error(
      `Missing required Azure env vars: ${missing.join(", ")}. Check your .env or process env.`
    );
  }

  return new ConfidentialClientApplication({
    auth: {
      clientId: clientId as string,
      authority: authority as string,
      clientSecret: clientSecret as string,
    },
  });
}

function getMsalInstance(): ConfidentialClientApplication {
  if (!cachedMsalInstance) {
    cachedMsalInstance = createMsalInstance();
  }
  return cachedMsalInstance;
}

export class AuthService {
  static async getAuthUrl(): Promise<string> {
    const authCodeUrlParams = {
      scopes: [process.env.AZURE_SCOPE!],
      redirectUri: process.env.AZURE_REDIRECT_URI!,
    };
    return getMsalInstance().getAuthCodeUrl(authCodeUrlParams);
  }

  static async getTokenFromCode(code: string) {
    console.log("Auth Callback  service Triggered");
    const tokenRequest = {
      code,
      scopes: [process.env.AZURE_SCOPE!],
      redirectUri: process.env.AZURE_REDIRECT_URI!,
    };
    return getMsalInstance().acquireTokenByCode(tokenRequest);
  }
}
