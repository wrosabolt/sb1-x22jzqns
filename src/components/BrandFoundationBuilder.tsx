import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Download, Loader2, Home } from 'lucide-react';
import { brandFoundationQuestions } from '../data/brandFoundationQuestions';
import { exampleFoundationAnswers } from '../data/exampleFoundationAnswers';
import { supabase } from '../lib/supabase';
import { getUserName } from '../utils/userProfile';
import { generateFoundationDocument } from '../utils/foundationDocumentGenerator';
import { generateBrandFoundationPDF } from '../utils/brandFoundationPdfGenerator';
import { updateSectionProgress } from '../utils/userProgress';

interface BrandFoundationBuilderProps {
  userEmail: string;
  onBackToSections: () => void;
}

interface NicheSelection {
  niche_title: string;
  niche_description: string;
}

export function BrandFoundationBuilder({ userEmail, onBackToSections }: BrandFoundationBuilderProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [userName, setUserName] = useState('');
  const [responses, setResponses] = useState<Record<number, string>>(exampleFoundationAnswers);
  const [foundationId, setFoundationId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [foundationDocument, setFoundationDocument] = useState<string | null>(null);
  const [loadingUserData, setLoadingUserData] = useState(true);
  const [selectedNiche, setSelectedNiche] = useState<NicheSelection | null>(null);

  const question = brandFoundationQuestions[currentQuestion];
  const progress = ((currentQuestion + 1) / brandFoundationQuestions.length) * 100;
  const isLastQuestion = currentQuestion === brandFoundationQuestions.length - 1;
  const allQuestionsAnswered = brandFoundationQuestions.every(q => responses[q.id]?.trim());

  const currentSection = question.section;
  const previousQuestion = currentQuestion > 0 ? brandFoundationQuestions[currentQuestion - 1] : null;
  const isNewSection = !previousQuestion || previousQuestion.section !== currentSection;

  useEffect(() => {
    loadExistingData();
  }, [userEmail]);

  const loadExistingData = async () => {
    setLoadingUserData(true);

    const { userName: existingUserName } = await getUserName(userEmail);
    if (existingUserName) {
      setUserName(existingUserName);
    }

    const { data: nicheData } = await supabase
      .from('niche_selections')
      .select('niche_title, niche_description')
      .eq('user_email', userEmail.toLowerCase().trim())
      .maybeSingle();

    if (nicheData) {
      setSelectedNiche(nicheData);
    }

    const { data, error } = await supabase
      .from('brand_foundation_responses')
      .select('*')
      .eq('user_email', userEmail.toLowerCase().trim())
      .maybeSingle();

    if (!error && data) {
      setFoundationId(data.id);
      setResponses(data.responses || {});
      if (data.foundation_document) {
        setFoundationDocument(data.foundation_document);
      }
    }

    setLoadingUserData(false);
  };

  const saveProgress = async () => {
    if (!userName) return;

    setSaving(true);
    try {
      const dataToSave = {
        user_email: userEmail.toLowerCase().trim(),
        user_name: userName,
        responses,
        completed: allQuestionsAnswered,
        updated_at: new Date().toISOString()
      };

      if (foundationId) {
        const { error } = await supabase
          .from('brand_foundation_responses')
          .update(dataToSave)
          .eq('id', foundationId);

        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from('brand_foundation_responses')
          .insert(dataToSave)
          .select()
          .single();

        if (error) throw error;
        if (data) setFoundationId(data.id);
      }
    } catch (error) {
      console.error('Error saving progress:', error);
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    if (responses[question.id] && userName) {
      const debounce = setTimeout(() => {
        saveProgress();
      }, 1000);
      return () => clearTimeout(debounce);
    }
  }, [responses, userName]);

  const handleNext = () => {
    if (currentQuestion < brandFoundationQuestions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleGenerateDocument = async () => {
    if (!allQuestionsAnswered || !foundationId) return;

    setGenerating(true);
    try {
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

      if (!supabaseUrl || !supabaseAnonKey) {
        throw new Error('Supabase configuration is missing');
      }

      const apiUrl = `${supabaseUrl}/functions/v1/generate-foundation-document`;

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 120000);

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${supabaseAnonKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userName,
          responses,
          questions: brandFoundationQuestions.map(q => ({
            id: q.id,
            section: q.section,
            question: q.question
          }))
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text();
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { error: errorText };
        }
        throw new Error(errorData.error || `Failed to generate foundation document (${response.status})`);
      }

      const responseData = await response.json();
      const documentText = responseData.document;

      const { error } = await supabase
        .from('brand_foundation_responses')
        .update({
          foundation_document: documentText,
          document_generated: true,
          updated_at: new Date().toISOString()
        })
        .eq('id', foundationId);

      if (error) throw error;

      setFoundationDocument(documentText);

      await updateSectionProgress(userEmail, 2, true);

    } catch (error: any) {
      console.error('Error generating foundation document:', error);
      if (error.name === 'AbortError') {
        alert('Request timed out. The AI is taking longer than expected. Please try again.');
      } else {
        const errorMessage = error.message || 'Failed to generate foundation document. Please try again.';
        alert(errorMessage);
      }
    } finally {
      setGenerating(false);
    }
  };

  const handleDownloadDocument = async () => {
    if (!foundationDocument || foundationDocument === 'PDF Generated') {
      alert('No document available to download. Please generate the document first.');
      return;
    }

    try {
      const nicheName = selectedNiche?.niche_title || undefined;
      const { blob, fileName } = generateBrandFoundationPDF(userName, foundationDocument, nicheName);
      console.log('PDF generated, blob size:', blob.size, 'fileName:', fileName);

      const url = URL.createObjectURL(blob);
      console.log('Blob URL created:', url);

      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';

      document.body.appendChild(a);
      console.log('Anchor element appended, triggering click...');

      setTimeout(() => {
        try {
          a.dispatchEvent(new MouseEvent('click', {
            bubbles: true,
            cancelable: true,
            view: window
          }));
          console.log('Click dispatched');
        } catch (e) {
          console.log('dispatchEvent failed, trying direct click');
          a.click();
        }
      }, 50);

      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        console.log('Cleanup complete');
      }, 1000);

      await updateSectionProgress(userEmail, 2, true);
    } catch (error: any) {
      console.error('Download error:', error);
      alert(error.message || 'Failed to download document. Please try again.');
    }
  };

  if (loadingUserData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#E9F1FA] via-white to-[#E9F1FA] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-[#1A3B5C] mx-auto" />
          <p className="mt-4 text-[#1A3B5C] font-medium">Loading your data...</p>
        </div>
      </div>
    );
  }

  if (foundationDocument) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#E9F1FA] via-white to-[#E9F1FA] py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={onBackToSections}
            className="mb-6 flex items-center gap-2 text-[#1A3B5C] hover:text-[#00ABE4] transition-colors"
          >
            <Home className="w-5 h-5" />
            <span className="font-medium">Back to Sections</span>
          </button>

          <div className="bg-white rounded-2xl shadow-2xl p-8 md:p-12 border border-[#00ABE4]/20">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-[#1A3B5C] mb-4">
                Your Brand Foundation Document is Ready!
              </h1>
              <p className="text-lg text-gray-700">
                G'day {userName}! You've just created something incredibly valuable.
              </p>
            </div>

            <div className="space-y-4 mb-8">
              <button
                onClick={handleDownloadDocument}
                className="w-full bg-[#00ABE4] hover:bg-[#1A3B5C] text-white font-bold py-4 px-6 rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 flex items-center justify-center gap-3"
                type="button"
              >
                <Download className="w-5 h-5 pointer-events-none" />
                Download Your Brand Foundation Document
              </button>

              <button
                onClick={onBackToSections}
                className="w-full bg-white hover:bg-gray-50 text-[#1A3B5C] font-semibold py-4 px-6 rounded-lg transition-all duration-200 border-2 border-[#00ABE4] flex items-center justify-center gap-3"
              >
                <Home className="w-5 h-5" />
                Return to Section Menu
              </button>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-8 border border-blue-300 max-h-[600px] overflow-y-auto">
              <div className="prose prose-sm max-w-none">
                {foundationDocument.split('\n').map((line, index) => {
                  if (line.trim() === '' || line.trim() === '---') {
                    return <div key={index} className="h-4" />;
                  }

                  if (line.startsWith('# ')) {
                    return (
                      <h1 key={index} className="text-3xl font-bold text-[#1A3B5C] mt-6 mb-4 pb-2 border-b-2 border-[#00ABE4]">
                        {line.replace(/^#\s+/, '')}
                      </h1>
                    );
                  }

                  if (line.startsWith('## ')) {
                    return (
                      <h2 key={index} className="text-2xl font-bold text-[#1A3B5C] mt-5 mb-3">
                        {line.replace(/^##\s+/, '')}
                      </h2>
                    );
                  }

                  if (line.startsWith('### ')) {
                    return (
                      <h3 key={index} className="text-xl font-semibold text-[#1A3B5C] mt-4 mb-2">
                        {line.replace(/^###\s+/, '')}
                      </h3>
                    );
                  }

                  if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
                    return (
                      <div key={index} className="flex items-start gap-2 ml-4 mb-2">
                        <span className="text-[#00ABE4] font-bold mt-1">•</span>
                        <span className="text-gray-800 flex-1">{line.trim().substring(2)}</span>
                      </div>
                    );
                  }

                  if (line.trim().startsWith('**') && line.trim().endsWith('**')) {
                    return (
                      <p key={index} className="font-bold text-gray-900 my-2">
                        {line.trim().replace(/^\*\*/, '').replace(/\*\*$/, '')}
                      </p>
                    );
                  }

                  return (
                    <p key={index} className="text-gray-800 leading-relaxed mb-2">
                      {line}
                    </p>
                  );
                })}
              </div>
            </div>

            <div className="mt-8 p-6 bg-yellow-50 border border-yellow-200 rounded-lg">
              <h3 className="font-bold text-gray-900 mb-2">How to Use Your Foundation Document:</h3>
              <ol className="list-decimal list-inside space-y-2 text-gray-700">
                <li>Copy the entire document</li>
                <li>Start a new conversation in Claude AI</li>
                <li>Paste your foundation document first</li>
                <li>Then give Claude your specific writing task</li>
                <li>Watch as it creates content that sounds exactly like you!</li>
              </ol>
            </div>

            <div className="mt-6">
              <button
                onClick={handleDownloadDocument}
                className="w-full bg-[#00ABE4] hover:bg-[#1A3B5C] text-white font-bold py-4 px-6 rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 flex items-center justify-center gap-3"
                type="button"
              >
                <Download className="w-5 h-5 pointer-events-none" />
                Download Your Brand Foundation Document
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#E9F1FA] via-white to-[#E9F1FA] py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={onBackToSections}
          className="mb-6 flex items-center gap-2 text-[#1A3B5C] hover:text-[#00ABE4] transition-colors"
        >
          <Home className="w-5 h-5" />
          <span className="font-medium">Back to Sections</span>
        </button>

        <div className="mb-6">
          <div className="bg-white rounded-full h-3 overflow-hidden border border-[#00ABE4]/20 shadow-sm">
            <div
              className="h-full bg-gradient-to-r from-[#00ABE4] to-[#1A3B5C] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between mt-2 text-sm">
            <span className="text-[#1A3B5C] font-medium">
              Question {currentQuestion + 1} of {brandFoundationQuestions.length}
            </span>
            <span className="text-[#1A3B5C] font-medium">{Math.round(progress)}% Complete</span>
          </div>
        </div>

        {selectedNiche && (
          <div className="bg-gradient-to-r from-[#00ABE4] to-[#1A3B5C] rounded-xl p-5 mb-6 shadow-lg border-2 border-[#00ABE4]">
            <div className="flex items-start gap-3">
              <span className="text-2xl">🎯</span>
              <div className="flex-1">
                <h3 className="text-white font-bold text-lg mb-1">Answer All Questions With Your Niche In Mind</h3>
                <p className="text-white text-sm mb-2">
                  Remember to frame all your answers around your selected niche:
                </p>
                <div className="bg-white bg-opacity-20 rounded-lg p-3 backdrop-blur-sm">
                  <p className="text-white font-semibold text-base">"{selectedNiche.niche_title}"</p>
                </div>
                <p className="text-white text-xs mt-2 italic">
                  Every question should be answered specifically for this niche and target audience.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-2xl p-6 md:p-10 border border-[#00ABE4]/20 mb-6">
          {isNewSection && (
            <div className="mb-6 pb-6 border-b-2 border-[#00ABE4]">
              <h2 className="text-2xl font-bold text-[#1A3B5C]">{currentSection}</h2>
            </div>
          )}

          <div className="mb-8">
            <label className="block text-xl md:text-2xl font-bold text-[#1A3B5C] mb-4">
              {question.question}
            </label>
            {question.helpText && (
              <p className="text-sm text-gray-600 mb-4 italic">💡 {question.helpText}</p>
            )}
            <textarea
              value={responses[question.id] || ''}
              onChange={(e) => setResponses({ ...responses, [question.id]: e.target.value })}
              placeholder={question.placeholder}
              className="w-full px-4 py-3 text-base border border-blue-300 rounded-lg focus:ring-2 focus:ring-[#05C3DD] focus:border-[#00ABE4] outline-none transition bg-white hover:border-blue-400 min-h-[200px] resize-y"
              rows={8}
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={handlePrevious}
              disabled={currentQuestion === 0}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 border-2 border-[#00ABE4] text-[#1A3B5C] rounded-lg hover:bg-[#00ABE4] hover:text-white transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
            >
              <ChevronLeft className="w-5 h-5" />
              Previous
            </button>

            {!isLastQuestion ? (
              <button
                onClick={handleNext}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-[#00ABE4] text-white rounded-lg hover:bg-[#1A3B5C] transition-all duration-300 shadow-lg hover:shadow-xl font-semibold"
              >
                Next
                <ChevronRight className="w-5 h-5" />
              </button>
            ) : (
              <button
                onClick={handleGenerateDocument}
                disabled={!allQuestionsAnswered || generating}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-[#00ABE4] text-white rounded-lg hover:bg-[#1A3B5C] transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
              >
                {generating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Generating Your Document...
                  </>
                ) : (
                  <>
                    <Download className="w-5 h-5" />
                    Generate Foundation Document
                  </>
                )}
              </button>
            )}
          </div>

          {saving && (
            <div className="mt-4 text-center text-sm text-gray-500 italic">
              Saving your progress...
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl p-6 shadow-lg border border-[#00ABE4]/20">
          <h3 className="font-bold text-[#1A3B5C] mb-3">Wayne's Tips:</h3>
          <ul className="space-y-2 text-gray-700 text-sm">
            <li className="flex items-start gap-2">
              <span className="text-[#00ABE4] font-bold">→</span>
              <span>Take your time with each question - the better your answers, the better your results</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-[#00ABE4] font-bold">→</span>
              <span>Write naturally like you're talking to a friend - don't try to sound "professional"</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-[#00ABE4] font-bold">→</span>
              <span>Your progress is automatically saved, so you can come back anytime</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
