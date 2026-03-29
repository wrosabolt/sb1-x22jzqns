import { supabase } from '../lib/supabase';

export interface UserProgress {
  id: string;
  user_email: string;
  section_1_completed: boolean;
  section_2_completed: boolean;
  section_3_completed: boolean;
  section_4_completed: boolean;
  current_section: number;
  created_at: string;
  updated_at: string;
}

export async function getUserProgress(email: string): Promise<UserProgress | null> {
  try {
    const { data, error } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_email', email.toLowerCase().trim())
      .maybeSingle();

    if (error) {
      console.error('Error fetching user progress:', error);
      return null;
    }

    if (!data) {
      const newProgress = await createUserProgress(email);
      return newProgress;
    }

    return data;
  } catch (error) {
    console.error('Unexpected error fetching user progress:', error);
    return null;
  }
}

export async function createUserProgress(email: string): Promise<UserProgress | null> {
  try {
    const { data, error } = await supabase
      .from('user_progress')
      .insert({
        user_email: email.toLowerCase().trim(),
        section_1_completed: false,
        section_2_completed: false,
        section_3_completed: false,
        section_4_completed: false,
        current_section: 1
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating user progress:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Unexpected error creating user progress:', error);
    return null;
  }
}

export async function updateSectionProgress(
  email: string,
  sectionNumber: number,
  completed: boolean
): Promise<boolean> {
  try {
    const updateData: any = {
      updated_at: new Date().toISOString()
    };

    updateData[`section_${sectionNumber}_completed`] = completed;

    const { error } = await supabase
      .from('user_progress')
      .update(updateData)
      .eq('user_email', email.toLowerCase().trim());

    if (error) {
      console.error('Error updating section progress:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Unexpected error updating section progress:', error);
    return false;
  }
}

export async function updateCurrentSection(email: string, sectionNumber: number): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('user_progress')
      .update({
        current_section: sectionNumber,
        updated_at: new Date().toISOString()
      })
      .eq('user_email', email.toLowerCase().trim());

    if (error) {
      console.error('Error updating current section:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Unexpected error updating current section:', error);
    return false;
  }
}
