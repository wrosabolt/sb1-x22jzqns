import type { BrandQuestion } from '../data/brandFoundationQuestions';
import { generateBrandFoundationPDF } from './brandFoundationPdfGenerator';

export async function generateFoundationDocument(
  userName: string,
  responses: Record<number, string>,
  questions: BrandQuestion[],
  nicheName?: string
): Promise<{ blob: Blob; fileName: string }> {
  console.log('Generating foundation document with Claude AI...');

  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Supabase configuration is missing');
  }

  const apiUrl = `${supabaseUrl}/functions/v1/generate-foundation-document`;

  console.log('Calling edge function:', apiUrl);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 120000);

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${supabaseAnonKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userName,
        responses,
        questions: questions.map(q => ({
          id: q.id,
          section: q.section,
          question: q.question
        }))
      }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    console.log('Response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Error response:', errorText);
      let errorData;
      try {
        errorData = JSON.parse(errorText);
      } catch {
        errorData = { error: errorText };
      }
      throw new Error(errorData.error || `Failed to generate foundation document (${response.status})`);
    }

    const responseData = await response.json();
    console.log('AI-generated foundation document received, length:', responseData.document?.length);

    const pdfResult = generateBrandFoundationPDF(userName, responseData.document, nicheName);

    console.log('Foundation document PDF generated successfully');
    return pdfResult;
  } catch (error: any) {
    clearTimeout(timeoutId);

    if (error.name === 'AbortError') {
      throw new Error('Request timed out. The AI is taking longer than expected. Please try again.');
    }

    console.error('Error in generateFoundationDocument:', error);
    throw error;
  }
}
