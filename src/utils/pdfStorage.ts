import { supabase } from '../lib/supabase';

interface SavePDFOptions {
  userEmail: string;
  userName: string;
  documentType: 'knowledge_assessment' | 'niche_research' | 'niche_selection';
  fileName: string;
  pdfBlob: Blob;
  assessmentId?: string;
  nicheSelectionId?: string;
  researchId?: string;
}

export async function savePDFToStorage(options: SavePDFOptions): Promise<{ success: boolean; error?: string }> {
  try {
    const { userEmail, userName, documentType, fileName, pdfBlob, assessmentId, nicheSelectionId, researchId } = options;

    const sanitizedEmail = userEmail.toLowerCase().trim();
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const sanitizedFileName = fileName.replace(/[^a-z0-9._-]/gi, '_');
    const filePath = `${sanitizedEmail}/${documentType}/${timestamp}_${sanitizedFileName}`;

    const { error: uploadError } = await supabase.storage
      .from('user-documents')
      .upload(filePath, pdfBlob, {
        contentType: 'application/pdf',
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      console.error('Error uploading PDF:', uploadError);
      return { success: false, error: uploadError.message };
    }

    const { error: dbError } = await supabase
      .from('user_documents')
      .insert({
        user_email: sanitizedEmail,
        user_name: userName,
        document_type: documentType,
        file_name: fileName,
        file_path: filePath,
        file_size: pdfBlob.size,
        assessment_id: assessmentId || null,
        niche_selection_id: nicheSelectionId || null,
        research_id: researchId || null,
      });

    if (dbError) {
      console.error('Error saving document metadata:', dbError);

      await supabase.storage
        .from('user-documents')
        .remove([filePath]);

      return { success: false, error: dbError.message };
    }

    return { success: true };
  } catch (error) {
    console.error('Unexpected error saving PDF:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
}

export async function getUserDocuments(userEmail: string) {
  const sanitizedEmail = userEmail.toLowerCase().trim();

  const { data, error } = await supabase
    .from('user_documents')
    .select('*')
    .eq('user_email', sanitizedEmail)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching user documents:', error);
    return { documents: [], error: error.message };
  }

  return { documents: data || [], error: null };
}

export async function downloadPDF(filePath: string): Promise<{ success: boolean; blob?: Blob; error?: string }> {
  try {
    const { data, error } = await supabase.storage
      .from('user-documents')
      .download(filePath);

    if (error) {
      console.error('Error downloading PDF:', error);
      return { success: false, error: error.message };
    }

    return { success: true, blob: data };
  } catch (error) {
    console.error('Unexpected error downloading PDF:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    };
  }
}
