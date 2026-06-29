
import { useMsal } from '@azure/msal-react';
import type { AccountInfo } from "@azure/msal-browser";
import { FaUserCircle } from "react-icons/fa"

interface UserProfileProps {
  name?: string;
}

const UserProfile = ({ name }: UserProfileProps) => {
  const { accounts } = useMsal();

  const getUserName = (): string => {
    if (accounts.length > 0) {
      const account = accounts[0] as AccountInfo;
      const claims = account.idTokenClaims as Record<string, any> | undefined;

      return (
        account.name ||
        claims?.name ||
        claims?.given_name ||
        account.username?.split('@')[0] ||
        'User'
      );
    }
    return name || 'User';
  };

  const displayName = getUserName();

  return (
    <div className="flex flex-col items-center">
      <FaUserCircle className="w-6 h-6 text-gray-600 dark:text-gray-400" />
      <span className="text-sm font-medium text-gray-900 dark:text-white mt-1">
        {displayName}
      </span>
    </div>
  );
};

export default UserProfile;
