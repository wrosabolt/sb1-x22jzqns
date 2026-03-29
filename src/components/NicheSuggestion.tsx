import { useState, useEffect } from 'react';
import { Loader2, CheckCircle, AlertCircle, Pencil } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { questions } from '../data/questions';

interface NicheSuggestionProps {
  userName: string;
  responses: Record<number, string>;
  assessmentId: string;
  userEmail: string;
  onNicheSelected: (nicheId: string, nicheName: string) => void;
}

interface NicheOption {
  id: number;
  title: string;
  description: string;
  rationale: string;
  marketPotential: string;
}

export function NicheSuggestion({
  userName,
  responses,
  assessmentId,
  userEmail,
  onNicheSelected
}: NicheSuggestionProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [niches, setNiches] = useState<NicheOption[]>([]);
  const [selectedNiche, setSelectedNiche] = useState<string | null>(null);
  const [savingSelection, setSavingSelection] = useState(false);
  const [customNiche, setCustomNiche] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);

  useEffect(() => {
    generateNicheSuggestions();
  }, []);

  const generateNicheSuggestions = async () => {
    setLoading(true);
    setError(null);

    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

      if (!apiKey) {
        throw new Error('Gemini API key is not configured. Please add VITE_GEMINI_API_KEY to your .env file.');
      }

      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

      const questionsWithAnswers = Object.entries(responses)
        .map(([questionId, answer]) => {
          const question = questions.find(q => q.id === parseInt(questionId));
          return `
QUESTION ${questionId}: ${question?.title || 'Question'}
${question?.description || ''}

USER'S ANSWER:
${answer}
---`;
        })
        .join('\n\n');

      const prompt = `You are an expert course creation consultant analyzing a client's knowledge extraction assessment. Based on their detailed responses, generate 5 highly personalized mini-course niche suggestions.

USER NAME: ${userName}

USER'S COMPLETE ASSESSMENT RESPONSES:
${questionsWithAnswers}

INSTRUCTIONS:
Analyze these responses carefully and generate 5 specific, personalized mini-course niche ideas that:
1. Are directly based on the user's actual experiences, skills, and knowledge mentioned in their answers
2. Align with what people ask them about or their proven expertise
3. Combine their unique advantages and background
4. Have clear market demand and monetization potential
5. Are specific enough to be teachable in a mini-course format (not too broad)

For each niche, provide:
- A compelling, specific title (not generic)
- A clear description of what the course would teach
- A personalized rationale explaining WHY this works for THIS specific person based on their answers
- Market potential including target audience and realistic pricing

Return your response as a valid JSON array with exactly 5 objects, each containing:
{
  "title": "Specific Course Title",
  "description": "What students will learn and achieve",
  "rationale": "Why this is perfect for this specific person based on their responses",
  "marketPotential": "Target audience, demand level, and pricing potential"
}

IMPORTANT:
- Base suggestions ONLY on what the user actually shared in their responses
- Do NOT make up experiences or skills they didn't mention
- Be specific and personalized, not generic
- Return ONLY valid JSON array with no code blocks, no markdown formatting
- Ensure all strings are properly formatted without invalid escape sequences
- Use simple apostrophes and quotes - avoid complex Unicode characters`;

      console.log('Calling Gemini API with user responses...');
      const result = await model.generateContent(prompt);
      const responseText = result.response.text();

      console.log('Gemini API Response:', responseText);

      let jsonText = responseText.trim();

      if (jsonText.startsWith('```json')) {
        jsonText = jsonText.replace(/^```json\s*/i, '').replace(/```\s*$/, '');
      } else if (jsonText.startsWith('```')) {
        jsonText = jsonText.replace(/^```\s*/, '').replace(/```\s*$/, '');
      }

      const jsonMatch = jsonText.match(/\[[\s\S]*\]/);
      if (!jsonMatch) {
        console.error('Failed to extract JSON array from response');
        throw new Error('Failed to parse AI response. Please try again.');
      }

      let parsedNiches;
      try {
        let cleanJson = jsonMatch[0]
          .replace(/[\u2018\u2019]/g, "'")
          .replace(/[\u201C\u201D]/g, '"')
          .replace(/[\u2013\u2014]/g, '-')
          .replace(/\r\n/g, '\n')
          .replace(/\r/g, '\n');

        parsedNiches = JSON.parse(cleanJson);
      } catch (parseError: any) {
        console.error('JSON Parse Error:', parseError);
        console.error('Attempted to parse:', jsonMatch[0].substring(0, 500));
        throw new Error(`JSON parsing failed: ${parseError.message}. Please try again.`);
      }

      const formattedNiches: NicheOption[] = parsedNiches.map((niche: any, index: number) => ({
        id: index + 1,
        title: niche.title,
        description: niche.description,
        rationale: niche.rationale,
        marketPotential: niche.marketPotential
      }));

      setNiches(formattedNiches);
    } catch (err: any) {
      console.error('Error generating niche suggestions:', err);
      setError(err.message || 'Failed to generate niche suggestions. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectNiche = async (niche: NicheOption) => {
    setSelectedNiche(niche.title);
    setSavingSelection(true);

    try {
      console.log('Saving niche selection:', niche.title);

      const { data, error } = await supabase
        .from('niche_selections')
        .insert({
          assessment_id: assessmentId,
          user_email: userEmail,
          niche_title: niche.title,
          niche_description: niche.description,
          niche_rationale: niche.rationale,
          market_potential: niche.marketPotential
        })
        .select()
        .single();

      if (error) {
        console.error('Error saving niche selection:', error);
        setSavingSelection(false);
        return;
      }

      console.log('Niche selection saved successfully:', data);

      if (data) {
        setTimeout(() => {
          onNicheSelected(data.id, niche.title);
        }, 500);
      }
    } catch (err) {
      console.error('Unexpected error selecting niche:', err);
      setSavingSelection(false);
    }
  };

  const handleCustomNicheSubmit = async () => {
    if (!customNiche.trim()) {
      alert('Please enter a niche idea');
      return;
    }

    const customNicheOption: NicheOption = {
      id: 999,
      title: customNiche.trim(),
      description: 'Custom niche idea provided by user',
      rationale: 'User-selected custom niche based on personal insight',
      marketPotential: 'To be researched'
    };

    await handleSelectNiche(customNicheOption);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#E9F1FA] via-white to-[#E9F1FA] flex items-center justify-center px-4">
        <div className="max-w-2xl w-full bg-white rounded-2xl shadow-2xl p-12 border border-[#00ABE4]/20 text-center">
          <Loader2 className="w-16 h-16 text-[#00ABE4] animate-spin mx-auto mb-6" />
          <h2 className="text-3xl font-bold text-[#1A3B5C] mb-4">
            Analyzing Your Knowledge Profile
          </h2>
          <p className="text-gray-700 text-lg">
            Using AI to analyze your responses and generate personalized course niche suggestions based on your unique experience, skills, and market opportunities...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#E9F1FA] via-white to-[#E9F1FA] flex items-center justify-center px-4">
        <div className="max-w-2xl w-full bg-white rounded-2xl shadow-2xl p-12 border border-red-200 text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-6" />
          <h2 className="text-3xl font-bold text-[#1A3B5C] mb-4">
            Error Generating Suggestions
          </h2>
          <p className="text-red-600 text-lg mb-6">
            {error}
          </p>
          <button
            onClick={generateNicheSuggestions}
            className="bg-[#00ABE4] hover:bg-[#1A3B5C] text-white font-semibold py-3 px-8 rounded-lg transition-all duration-300 shadow-md hover:shadow-lg hover:scale-105"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#E9F1FA] via-white to-[#E9F1FA] py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-2xl shadow-2xl p-8 md:p-12 border border-[#00ABE4]/20 mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-[#1A3B5C] mb-4">
            Your Personalized Course Niche Suggestions
          </h1>
          <p className="text-gray-700 text-lg mb-2">
            G'day {userName}! Based on your knowledge extraction, I've identified 5 promising course niches that align with your experience and market demand.
          </p>
          <p className="text-[#1A3B5C] font-medium">
            Review each option carefully. When you select one, we'll move forward with comprehensive market research to validate your choice.
          </p>
        </div>

        <div className="space-y-6">
          {niches.map((niche) => (
            <div
              key={niche.id}
              className="bg-white rounded-xl shadow-lg p-6 md:p-8 border border-[#00ABE4]/20 hover:border-[#00ABE4] hover:shadow-2xl transition-all duration-300"
            >
              <div className="flex items-start justify-between mb-4">
                <h3 className="text-2xl font-bold text-[#1A3B5C] flex-1">
                  {niche.id}. {niche.title}
                </h3>
                {selectedNiche === niche.title && (
                  <CheckCircle className="w-6 h-6 text-green-400 flex-shrink-0 ml-4" />
                )}
              </div>

              <p className="text-gray-700 text-lg mb-4 leading-relaxed">
                {niche.description}
              </p>

              <div className="bg-[#00ABE4]/5 rounded-lg p-4 mb-4 border border-[#00ABE4]/20">
                <h4 className="text-[#00ABE4] font-semibold mb-2">Why This Works For You:</h4>
                <p className="text-gray-700 leading-relaxed">
                  {niche.rationale}
                </p>
              </div>

              <div className="bg-[#1A3B5C]/5 rounded-lg p-4 mb-6 border border-[#1A3B5C]/20">
                <h4 className="text-[#1A3B5C] font-semibold mb-2">Market Potential:</h4>
                <p className="text-gray-700 leading-relaxed">
                  {niche.marketPotential}
                </p>
              </div>

              <button
                onClick={() => handleSelectNiche(niche)}
                disabled={savingSelection && selectedNiche === niche.title}
                className="w-full bg-[#00ABE4] hover:bg-[#1A3B5C] text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 shadow-md hover:shadow-lg hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {savingSelection && selectedNiche === niche.title ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Selecting...
                  </>
                ) : selectedNiche === niche.title ? (
                  <>
                    <CheckCircle className="w-5 h-5" />
                    Selected - Loading Research...
                  </>
                ) : (
                  <>Select This Niche for Market Research</>
                )}
              </button>
            </div>
          ))}
        </div>

        <div className="mt-8 bg-white rounded-xl shadow-lg p-6 md:p-8 border border-[#00ABE4]/20">
          <div className="flex items-start gap-3 mb-4">
            <Pencil className="w-6 h-6 text-[#00ABE4] flex-shrink-0 mt-1" />
            <div className="flex-1">
              <h3 className="text-2xl font-bold text-[#1A3B5C] mb-2">
                Have Your Own Niche Idea?
              </h3>
              <p className="text-gray-700 mb-4">
                If none of these suggestions feel right, or you have a specific niche in mind, enter it below and we'll conduct market research for your custom idea.
              </p>
            </div>
          </div>

          {!showCustomInput ? (
            <button
              onClick={() => setShowCustomInput(true)}
              className="w-full bg-[#00ABE4] hover:bg-[#1A3B5C] text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 shadow-md hover:shadow-lg hover:scale-105"
            >
              Enter Your Own Niche Idea
            </button>
          ) : (
            <div className="space-y-4">
              <textarea
                value={customNiche}
                onChange={(e) => setCustomNiche(e.target.value)}
                placeholder="Enter your niche idea (e.g., 'Teaching busy parents meal prep strategies for picky eaters')"
                className="w-full px-4 py-3 bg-white text-gray-800 rounded-lg border border-[#00ABE4]/30 focus:border-[#00ABE4] focus:ring-2 focus:ring-[#00ABE4] focus:outline-none resize-none"
                rows={3}
              />
              <div className="flex gap-4">
                <button
                  onClick={handleCustomNicheSubmit}
                  disabled={!customNiche.trim() || savingSelection}
                  className="flex-1 bg-[#00ABE4] hover:bg-[#1A3B5C] text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 shadow-md hover:shadow-lg hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {savingSelection ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>Continue with This Niche</>
                  )}
                </button>
                <button
                  onClick={() => {
                    setShowCustomInput(false);
                    setCustomNiche('');
                  }}
                  disabled={savingSelection}
                  className="px-6 py-3 bg-gray-400 hover:bg-gray-500 text-white font-semibold rounded-lg transition duration-200 disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="mt-8 bg-[#00ABE4]/10 border-l-4 border-[#00ABE4] rounded-r-lg p-6 shadow-sm">
          <p className="text-gray-700 leading-relaxed">
            <strong className="text-[#1A3B5C]">Important:</strong> These suggestions are generated by AI based on your unique combination of experience, skills, and market analysis. Once you select a niche, we'll conduct comprehensive market research to identify competitors, keywords, pain points, and positioning strategies to help you create a successful course.
          </p>
        </div>
      </div>
    </div>
  );
}
