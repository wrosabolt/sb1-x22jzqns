import { useState } from 'react';
import { WelcomePage } from './WelcomePage';

interface LicenseCheckProps {
  children: React.ReactNode;
  onLoginSuccess: (email: string) => void;
}

export function LicenseCheck({ children, onLoginSuccess }: LicenseCheckProps) {
  const [hasVerifiedAccess, setHasVerifiedAccess] = useState(false);
  const [userEmail, setUserEmail] = useState<string>('');

  const handleLoginSuccess = (email: string) => {
    setUserEmail(email);
    setHasVerifiedAccess(true);
    onLoginSuccess(email);
  };

  if (hasVerifiedAccess) {
    return <>{children}</>;
  }

  return <WelcomePage onLoginSuccess={handleLoginSuccess} />;
}
