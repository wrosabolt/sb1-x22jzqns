import { supabase } from '../lib/supabase';

export async function saveUserName(email: string, userName: string): Promise<{ success: boolean; error?: string }> {
  try {
    const normalizedEmail = email.toLowerCase().trim();
    console.log('Attempting to save user name:', { email: normalizedEmail, userName });

    const { error, count } = await supabase
      .from('user_licenses')
      .update({ user_name: userName })
      .eq('email', normalizedEmail);

    console.log('Update response:', { error, count });

    if (error) {
      console.error('Error saving user name:', error);
      return { success: false, error: error.message };
    }

    console.log('User name saved successfully');
    return { success: true };
  } catch (error) {
    console.error('Unexpected error saving user name:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
}

export async function getUserName(email: string): Promise<{ userName: string | null; error?: string }> {
  try {
    const normalizedEmail = email.toLowerCase().trim();
    console.log('Fetching user name for email:', normalizedEmail);

    const { data, error } = await supabase
      .from('user_licenses')
      .select('user_name')
      .eq('email', normalizedEmail)
      .maybeSingle();

    console.log('getUserName response:', { data, error });

    if (error) {
      console.error('Error fetching user name:', error);
      return { userName: null, error: error.message };
    }

    if (!data) {
      console.warn('No user license record found for:', normalizedEmail);
      return { userName: null, error: 'No user record found' };
    }

    console.log('Retrieved user_name:', data.user_name);
    return { userName: data?.user_name || null };
  } catch (error) {
    console.error('Unexpected error fetching user name:', error);
    return {
      userName: null,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
}

export async function getUserProfile(email: string): Promise<{
  userName: string | null;
  instructorName: string;
  error?: string
}> {
  try {
    const { data, error } = await supabase
      .from('user_licenses')
      .select('user_name, instructor_name')
      .eq('email', email.toLowerCase().trim())
      .maybeSingle();

    if (error) {
      console.error('Error fetching user profile:', error);
      return { userName: null, instructorName: 'Wayne', error: error.message };
    }

    return {
      userName: data?.user_name || null,
      instructorName: data?.instructor_name || 'Wayne'
    };
  } catch (error) {
    console.error('Unexpected error fetching user profile:', error);
    return {
      userName: null,
      instructorName: 'Wayne',
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
}
