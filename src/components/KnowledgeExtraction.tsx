import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Download, Loader2 } from 'lucide-react';
import { questions } from '../data/questions';
import { exampleAnswers } from '../data/exampleAnswers';
import { supabase } from '../lib/supabase';
import { generatePDF } from '../utils/pdfGenerator';
import { savePDFToStorage } from '../utils/pdfStorage';
import { saveUserName, getUserName } from '../utils/userProfile';
import { updateSectionProgress } from '../utils/userProgress';

interface KnowledgeExtractionProps {
  userEmail: string;
  onComplete: (assessmentId: string, userName: string, responses: Record<number, string>) => void;
}

export function KnowledgeExtraction({ userEmail, onComplete }: KnowledgeExtractionProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [userName, setUserName] = useState('');
  const [showNameInput, setShowNameInput] = useState(true);
  const [responses, setResponses] = useState<Record<number, string>>(exampleAnswers);
  const [assessmentId, setAssessmentId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [loadingUserData, setLoadingUserData] = useState(true);

  const question = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const isLastQuestion = currentQuestion === questions.length - 1;
  const allQuestionsAnswered = questions.every(q => responses[q.id]?.trim());

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    setLoadingUserData(true);
    console.log('Loading user data for email:', userEmail);

    const userNameResult = await getUserName(userEmail);
    console.log('getUserName result:', userNameResult);

    const { data: { user } } = await supabase.auth.getUser();

    let assessmentData = null;
    if (user) {
      const { data } = await supabase
        .from('knowledge_assessments')
        .select('*')
        .eq('user_id', user.id)
        .eq('completed', false)
        .maybeSingle();
      assessmentData = data;
    }

    const nameFromLicense = userNameResult.userName?.trim();
    const nameFromAssessment = assessmentData?.user_name?.trim();
    const finalName = nameFromAssessment || nameFromLicense || '';

    console.log('Final name decision:', { nameFromLicense, nameFromAssessment, finalName });

    if (finalName) {
      console.log('User has name, skipping input:', finalName);
      setUserName(finalName);
      setShowNameInput(false);

      if (assessmentData) {
        setAssessmentId(assessmentData.id);
        const loadedResponses = assessmentData.responses || {};
        const mergedResponses = { ...exampleAnswers, ...loadedResponses };
        setResponses(mergedResponses);
      } else {
        const tempId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        setAssessmentId(tempId);
      }
    } else {
      console.log('No user name found, showing input');
      setShowNameInput(true);
    }

    setLoadingUserData(false);
  };

  const saveResponse = async (questionId: number, answer: string) => {
    const newResponses = { ...responses, [questionId]: answer };
    setResponses(newResponses);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    setSaving(true);

    try {
      const isTemporaryId = assessmentId?.startsWith('temp_');

      if (assessmentId && !isTemporaryId) {
        await supabase
          .from('knowledge_assessments')
          .update({
            responses: newResponses,
            updated_at: new Date().toISOString(),
            completed: allQuestionsAnswered
          })
          .eq('id', assessmentId);
      } else {
        const { data } = await supabase
          .from('knowledge_assessments')
          .insert({
            user_id: user.id,
            user_email: userEmail,
            user_name: userName,
            responses: newResponses,
            completed: false
          })
          .select()
          .single();

        if (data) {
          setAssessmentId(data.id);
        }
      }
    } finally {
      setSaving(false);
    }
  };

  const handleNameSubmit = async () => {
    if (userName.trim()) {
      console.log('=== SAVE USER NAME DEBUG ===');
      console.log('User name to save:', userName.trim());
      console.log('User email:', userEmail);
      console.log('Email type:', typeof userEmail);
      console.log('Email is empty?', !userEmail);

      if (!userEmail) {
        console.error('ERROR: userEmail is empty!');
        alert('Error: No user email found. Please try logging in again.');
        return;
      }

      const result = await saveUserName(userEmail, userName.trim());
      console.log('Save result:', result);

      if (result.success) {
        setShowNameInput(false);

        if (!assessmentId) {
          const tempId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
          setAssessmentId(tempId);
        }
      } else {
        console.error('Failed to save user name:', result.error);
        alert(`Failed to save your name: ${result.error || 'Unknown error'}`);
      }
    }
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleDownloadPDF = async () => {
    setGenerating(true);

    try {
      const { blob, fileName } = await generatePDF(userName, responses, questions);
      console.log('PDF generated, blob size:', blob.size, 'fileName:', fileName);

      const url = window.URL.createObjectURL(blob);
      console.log('Blob URL created:', url);

      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);

      requestAnimationFrame(() => {
        link.click();
        console.log('Download triggered');

        setTimeout(() => {
          document.body.removeChild(link);
          window.URL.revokeObjectURL(url);
          console.log('Cleanup complete');
        }, 200);
      });

      const isValidUUID = assessmentId && !assessmentId.startsWith('temp_');

      const saveResult = await savePDFToStorage({
        userEmail,
        userName,
        documentType: 'knowledge_assessment',
        fileName,
        pdfBlob: blob,
        assessmentId: isValidUUID ? assessmentId : undefined,
      });

      if (!saveResult.success) {
        console.error('Failed to save PDF to storage:', saveResult.error);
      }

      if (assessmentId && !assessmentId.startsWith('temp_')) {
        await supabase
          .from('knowledge_assessments')
          .update({ completed: true })
          .eq('id', assessmentId);
      }

      await updateSectionProgress(userEmail, 1, true);
    } catch (error) {
      console.error('Error in handleDownloadPDF:', error);
      alert('Failed to download PDF. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  if (loadingUserData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#E9F1FA] via-white to-[#E9F1FA] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-[#00ABE4] animate-spin mx-auto mb-4" />
          <p className="text-[#1A3B5C] text-lg font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  if (showNameInput) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#E9F1FA] via-white to-[#E9F1FA] flex items-center justify-center px-4">
        <div className="max-w-2xl w-full">
          <div className="bg-white rounded-2xl shadow-2xl p-8 md:p-12 border border-[#00ABE4]/20">
            <div className="text-center mb-8">
              <h1 className="text-4xl md:text-5xl font-bold text-[#1A3B5C] mb-4">
                MCM - Knowledge Extraction
              </h1>
              <p className="text-[#1A3B5C] text-lg mb-2 font-semibold">
                Wayne's Knowledge Extraction Assistant
              </p>
              <p className="text-xl text-[#1A3B5C] font-medium mt-6">
                G'day! First things first - what's your name?
              </p>
              <p className="text-gray-700 mt-3">
                I want to make this personal since we're about to uncover some real gold together.
              </p>
            </div>

            <div className="space-y-4">
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleNameSubmit()}
                placeholder="Enter your name here"
                className="w-full px-6 py-4 text-lg border border-[#00ABE4]/30 rounded-lg focus:ring-2 focus:ring-[#00ABE4] focus:border-[#00ABE4] outline-none transition bg-white hover:border-[#00ABE4]/50"
                autoFocus
              />
              <button
                onClick={handleNameSubmit}
                disabled={!userName.trim()}
                className="w-full bg-[#00ABE4] hover:bg-[#1A3B5C] text-white font-semibold py-4 px-6 rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed text-lg"
              >
                Let's Go!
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
        <div className="mb-6">
          <div className="bg-white rounded-full h-3 overflow-hidden border border-[#00ABE4]/20 shadow-sm">
            <div
              className="bg-gradient-to-r from-[#00ABE4] to-[#1A3B5C] h-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between items-center mt-2">
            <span className="text-[#1A3B5C] text-sm font-medium">
              Question {currentQuestion + 1} of {questions.length}
            </span>
            {saving && (
              <span className="text-[#00ABE4] text-sm flex items-center gap-2 font-semibold">
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving...
              </span>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8 md:p-12 border border-[#00ABE4]/20">
          <div className="mb-8">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-3xl md:text-4xl font-bold text-[#1A3B5C]">
                Question {question.id}: {question.title}
              </h2>
              <span className="bg-[#00ABE4] text-white px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap ml-4 shadow-md">
                {question.id}/14
              </span>
            </div>

            <p className="text-gray-700 text-lg mb-6">
              {question.description}
            </p>

            {question.bullets.length > 0 && (
              <div className="mb-6">
                {question.id === 7 ? (
                  <div className="space-y-4">
                    {question.bullets.map((bullet, index) => (
                      <p key={index} className="text-gray-700 leading-relaxed">
                        {bullet}
                      </p>
                    ))}
                  </div>
                ) : (
                  <>
                    <p className="text-[#1A3B5C] font-semibold mb-3">
                      {question.id === 1 ? 'Include:' :
                       question.id === 2 ? 'Tell me about:' :
                       question.id === 3 ? 'Think about conversations with friends, family, neighbors, and coworkers:' :
                       question.id === 4 ? 'Include:' :
                       question.id === 5 ? 'Think about:' :
                       question.id === 6 ? 'Consider:' :
                       question.id === 8 ? 'Consider:' :
                       question.id === 9 ? 'Think about times you taught or helped others learn:' :
                       question.id === 10 ? 'Consider:' :
                       question.id === 11 ? 'Recall:' :
                       question.id === 12 ? 'Think about your ideal students:' :
                       question.id === 13 ? 'Looking at everything you have written, identify patterns:' :
                       'Almost there! Final reflection:'}
                    </p>
                    <ul className="list-disc list-inside space-y-2 text-gray-700">
                      {question.bullets.map((bullet, index) => (
                        <li key={index}>{bullet}</li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            )}

            {question.subPrompts && question.subPrompts.length > 0 && (
              <div className="mb-6">
                <p className="text-[#1A3B5C] font-bold mb-3 text-lg">
                  {question.id === 1 ? 'For each role, tell me:' :
                   question.id === 2 ? 'For each interest, include:' :
                   question.id === 3 ? 'Write down:' :
                   question.id === 4 ? 'For each topic:' :
                   question.id === 5 ? 'For each challenge:' :
                   question.id === 6 ? 'For each result:' :
                   question.id === 8 ? 'Write about:' :
                   question.id === 9 ? 'For each experience:' :
                   question.id === 10 ? 'Think about:' :
                   question.id === 11 ? 'Document:' :
                   question.id === 12 ? 'Consider:' :
                   question.id === 13 ? 'Brainstorm potential course topics:' :
                   'Final thoughts:'}
                </p>
                <ul className="list-disc list-inside space-y-2 text-gray-700 font-medium">
                  {question.subPrompts.map((prompt, index) => (
                    <li key={index}>{prompt}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="bg-[#00ABE4]/10 border-l-4 border-[#00ABE4] p-4 mb-6 rounded-r-lg shadow-sm">
              <p className="text-[#1A3B5C] font-medium">
                {question.encouragement}
              </p>
            </div>
          </div>

          <div className="mb-6">
            <textarea
              value={responses[question.id] || exampleAnswers[question.id] || ''}
              onChange={(e) => saveResponse(question.id, e.target.value)}
              placeholder="Type your answer here... Take your time and be as detailed as you like."
              className="w-full h-64 px-4 py-3 border border-[#00ABE4]/30 rounded-lg focus:ring-2 focus:ring-[#00ABE4] focus:border-[#00ABE4] outline-none transition bg-white text-gray-800 placeholder-gray-400 resize-none hover:border-[#00ABE4]/50"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={handlePrevious}
              disabled={currentQuestion === 0}
              className="flex items-center justify-center gap-2 px-6 py-3 border-2 border-[#00ABE4] text-[#00ABE4] rounded-lg font-semibold hover:bg-[#00ABE4] hover:text-white transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
            >
              <ChevronLeft className="w-5 h-5" />
              Previous
            </button>

            {!isLastQuestion && (
              <button
                onClick={handleNext}
                className="flex-1 flex items-center justify-center gap-2 bg-[#00ABE4] hover:bg-[#1A3B5C] text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 shadow-md hover:shadow-lg hover:scale-105"
              >
                Continue
                <ChevronRight className="w-5 h-5" />
              </button>
            )}

            {isLastQuestion && allQuestionsAnswered && (
              <>
                <button
                  onClick={handleDownloadPDF}
                  disabled={generating}
                  className="flex-1 flex items-center justify-center gap-2 bg-[#1A3B5C] hover:bg-[#00ABE4] text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 shadow-md hover:shadow-lg disabled:opacity-50 hover:scale-105"
                >
                  {generating ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Generating PDF...
                    </>
                  ) : (
                    <>
                      <Download className="w-5 h-5" />
                      Download Knowledge PDF
                    </>
                  )}
                </button>
                <button
                  onClick={() => {
                    console.log('Button clicked!', { assessmentId, userName, responseCount: Object.keys(responses).length });
                    if (assessmentId) {
                      console.log('Calling onComplete...');
                      onComplete(assessmentId, userName, responses);
                    } else {
                      console.error('No assessmentId found!');
                      alert('Please wait for your assessment to save before continuing.');
                    }
                  }}
                  disabled={!assessmentId || saving}
                  className="flex-1 flex items-center justify-center gap-2 bg-[#00ABE4] hover:bg-[#1A3B5C] text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 shadow-md hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105"
                >
                  Continue to Niche Selection →
                </button>
              </>
            )}
          </div>

          {isLastQuestion && !allQuestionsAnswered && (
            <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <p className="text-amber-900 text-sm">
                Please complete all questions before downloading your PDF. You can navigate back to any question using the Previous button.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
