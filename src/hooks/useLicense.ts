import { useState } from 'react';

export interface License {
  id: string;
  email: string;
  status: string;
  product_name: string;
  purchase_date: string;
  expiry_date: string | null;
}

export function useLicense() {
  const [license, setLicense] = useState<License | null>(null);
  const [loading, setLoading] = useState(false);
  const [hasAccess, setHasAccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const verifyAccess = async (email: string, password: string) => {
    try {
      setLoading(true);
      setError(null);

      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

      console.log('Environment check:', {
        supabaseUrl,
        hasKey: !!supabaseKey,
      });

      if (!supabaseUrl || !supabaseKey) {
        throw new Error('Missing Supabase configuration. Please check environment variables.');
      }

      const apiUrl = `${supabaseUrl}/functions/v1/verify-access`;

      console.log('Calling API:', apiUrl);

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${supabaseKey}`,
          'apikey': supabaseKey,
        },
        body: JSON.stringify({ email: email.toLowerCase(), password }),
      });

      console.log('Response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Error response:', errorText);
        throw new Error(`Server error (${response.status}): ${errorText}`);
      }

      const result = await response.json();
      console.log('Result:', result);

      setHasAccess(result.hasAccess);

      if (result.hasAccess) {
        setLicense({
          id: result.contactId || '',
          email: email,
          status: 'active',
          product_name: 'Mini Course Magic',
          purchase_date: new Date().toISOString(),
          expiry_date: null,
        });
      } else {
        setLicense(null);
        const errorMsg = result.message || result.error || 'No access found';
        console.error('Access denied:', errorMsg);
        setError(errorMsg);
      }

      return result.hasAccess;
    } catch (err) {
      console.error('Error verifying access:', err);
      setHasAccess(false);
      setLicense(null);

      if (err instanceof TypeError && err.message.includes('fetch')) {
        setError('Unable to connect to the server. Please check your internet connection and try again.');
      } else {
        setError(err instanceof Error ? err.message : 'Unknown error');
      }

      return false;
    } finally {
      setLoading(false);
    }
  };

  return { license, loading, hasAccess, error, verifyAccess };
}
