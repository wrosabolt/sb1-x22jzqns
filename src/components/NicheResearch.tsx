import { useState, useEffect } from 'react';
import { Loader2, Download, ExternalLink } from 'lucide-react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import type { ResearchResult, Creator } from '../types/niche';

interface NicheResearchProps {
  nicheId: string;
  nicheName: string;
  userEmail: string;
  onDownloadPDF: (researchData: ResearchResult, nicheName: string) => void;
  onContinue?: () => void;
}

export function NicheResearch({
  nicheId,
  nicheName,
  userEmail,
  onDownloadPDF,
  onContinue
}: NicheResearchProps) {
  const [loading, setLoading] = useState(true);
  const [research, setResearch] = useState<ResearchResult | null>(null);

  useEffect(() => {
    console.log('NicheResearch component mounted for niche:', nicheName);
    conductMarketResearch();
  }, []);

  const conductMarketResearch = async () => {
    setLoading(true);

    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error('Gemini API key not configured');
      }

      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({
        model: 'gemini-2.5-flash',
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 8192,
        }
      });

      const prompt = `You are an expert market researcher specializing in online course creation and mini-course markets. Conduct comprehensive market research for the following niche: "${nicheName}"

CRITICAL URL REQUIREMENTS:
- Find REAL independent course creators who sell courses on their own websites
- DO NOT include courses from Udemy, Skillshare, Teachable, Coursera, or LinkedIn Learning
- Focus on creators who use platforms like: Gumroad, ConvertKit, Kajabi, Thinkific (self-hosted), Podia, or their own custom websites
- Look for well-known creators, influencers, and educators in the "${nicheName}" space who have their own branded websites
- Example valid URL patterns:
  * creator-name.com/course-name
  * creator-name.gumroad.com/product
  * learn.creator-name.com
  * courses.creator-name.com
- If you know of famous creators/experts in this niche, use their actual websites

Please provide detailed, realistic market research in the following JSON format. All data should be specific to "${nicheName}" and based on real market trends and competitors in this space:

{
  "executiveSummary": "A 2-3 sentence summary of the market opportunity for ${nicheName}",
  "competitors": [
    {
      "name": "Actual competitor course name",
      "creatorName": "Real creator's name",
      "pricePoint": "$XXX format",
      "mainPromise": "Their main transformation promise",
      "targetAudience": "Specific demographic and psychographic details",
      "uniqueSellingProposition": "What makes them unique",
      "salesPageUrl": "REAL URL - must be an actual working URL, not example.com",
      "marketingChannels": "Primary channels they use",
      "courseFormat": "How content is delivered",
      "successEvidence": "Social proof and metrics"
    }
  ],
  "primaryKeywords": ["keyword (monthly searches)", ...5 keywords],
  "longTailKeywords": ["specific long-tail keyword", ...10 keywords],
  "keywordCategories": {
    "problemAware": ["pain point keywords", ...4],
    "solutionAware": ["solution keywords", ...4],
    "productAware": ["product comparison keywords", ...4]
  },
  "topQuestions": [
    {"question": "Question text", "source": "Platform/community", "engagement": "metrics"}
  ],
  "topPainPoints": ["Specific pain point", ...10 items],
  "emotionalTriggers": {
    "fears": ["specific fear", ...5],
    "desires": ["specific desire", ...5],
    "transformations": ["from X to Y", ...5]
  },
  "marketGaps": {
    "unaddressedNeeds": ["gap description", ...4],
    "underservedPricePoints": ["price point description", ...2],
    "missingDeliveryFormats": ["format description", ...3]
  },
  "positioningStrategies": {
    "commonApproaches": ["approach", ...4],
    "authorityMethods": ["method", ...5],
    "transformationPromises": ["promise format", ...5]
  },
  "differentiationOpportunities": ["opportunity description", ...5],
  "strategicRecommendations": ["actionable recommendation", ...4],
  "bestSalesPages": ["REAL working URL (not example.com)", ...3 URLs],
  "topCreators": [
    {"name": "Creator Name", "handle": "username", "platform": "instagram"},
    {"name": "Another Creator", "handle": "handle2", "platform": "instagram"}
  ],
  "mostPromisingGap": "Single most promising market gap",
  "recommendedPositioning": "Specific positioning recommendation"
}

CRITICAL REQUIREMENTS FOR URLs:
- ONLY use URLs from independent creators with their own websites (NOT Udemy, Skillshare, Teachable, Coursera, LinkedIn Learning)
- For salesPageUrl: Use actual URLs from known creators in this space who host courses on:
  * Their own domain (e.g., patflynn.com, marieforleo.com, ryanholiday.net)
  * Gumroad (e.g., creator.gumroad.com/product-name)
  * Creator-owned course platforms
- For bestSalesPages: Provide 3 URLs to actual independent creator sales pages (NO marketplace URLs)
- ALL URLs must be from real, established creators you know of in this niche or adjacent niches
- If you don't know specific creators in this niche, use well-known creators from similar niches
- Include real creator names, actual course titles, and realistic price points
- NEVER use placeholder URLs or make up fake URLs

OTHER REQUIREMENTS:
- Return ONLY valid JSON with no code blocks, no markdown formatting
- Ensure all strings are properly formatted without invalid escape sequences
- Use ONLY double quotes for JSON property names and string values
- NEVER use single quotes in the JSON output
- Avoid apostrophes in text - use "do not" instead of "don't"
- Escape all special characters properly
- Use simple ASCII characters - avoid complex Unicode characters
- Provide at least 3 competitors with complete information
- Include at least 5 items in each array field
- For topCreators: Provide 5 creator objects, each with "name", "handle", and "platform" properties
- All creator handles should NOT include the @ symbol - just the username
- Set platform to "instagram" for all creators
- CRITICAL: The JSON must be valid and parseable by JSON.parse()`;

      console.log('Starting market research for:', nicheName);
      console.log('Sending request to Gemini API...');

      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Request timed out after 60 seconds')), 60000);
      });

      const resultPromise = model.generateContent(prompt);

      console.log('Waiting for API response...');
      const result = await Promise.race([resultPromise, timeoutPromise]) as any;
      console.log('Received response from API');

      const response = await result.response;
      console.log('Extracted response object');

      const text = response.text();
      console.log('Got text from response, length:', text.length);

      console.log('Gemini raw response:', text.substring(0, 500));

      let jsonText = text.trim();

      if (jsonText.startsWith('```json')) {
        jsonText = jsonText.replace(/^```json\s*/i, '').replace(/```\s*$/, '');
      } else if (jsonText.startsWith('```')) {
        jsonText = jsonText.replace(/^```\s*/, '').replace(/```\s*$/, '');
      }

      const jsonMatch = jsonText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        console.error('Failed to extract JSON from response');
        throw new Error('Invalid response format from AI - no JSON found');
      }

      let cleanJson = jsonMatch[0]
        .replace(/[\u2018\u2019]/g, "'")
        .replace(/[\u201C\u201D]/g, '"')
        .replace(/[\u2013\u2014]/g, '-')
        .replace(/\r\n/g, '\n')
        .replace(/\r/g, '\n')
        .replace(/\\'/g, "'")
        .replace(/([^\\])'/g, '$1\\"')
        .replace(/^'/g, '"')
        .replace(/,(\s*)'([^']+)':/g, ',$1"$2":')
        .replace(/\{(\s*)'([^']+)':/g, '{$1"$2":')
        .replace(/,(\s*[}\]])/g, '$1');

      console.log('Attempting to parse cleaned JSON...');
      console.log('First 500 chars of cleaned JSON:', cleanJson.substring(0, 500));

      let parsedData;
      try {
        parsedData = JSON.parse(cleanJson);
      } catch (parseError: any) {
        console.error('JSON parse error:', parseError.message);
        console.error('Failed JSON (first 1000 chars):', cleanJson.substring(0, 1000));
        throw new Error(`Failed to parse AI response: ${parseError.message}`);
      }

      const researchData: ResearchResult = {
        executiveSummary: parsedData.executiveSummary || '',
        competitors: parsedData.competitors || [],
        primaryKeywords: parsedData.primaryKeywords || [],
        longTailKeywords: parsedData.longTailKeywords || [],
        keywordCategories: {
          problemAware: parsedData.keywordCategories?.problemAware || [],
          solutionAware: parsedData.keywordCategories?.solutionAware || [],
          productAware: parsedData.keywordCategories?.productAware || []
        },
        topQuestions: parsedData.topQuestions || [],
        topPainPoints: parsedData.topPainPoints || [],
        emotionalTriggers: {
          fears: parsedData.emotionalTriggers?.fears || [],
          desires: parsedData.emotionalTriggers?.desires || [],
          transformations: parsedData.emotionalTriggers?.transformations || []
        },
        marketGaps: {
          unaddressedNeeds: parsedData.marketGaps?.unaddressedNeeds || [],
          underservedPricePoints: parsedData.marketGaps?.underservedPricePoints || [],
          missingDeliveryFormats: parsedData.marketGaps?.missingDeliveryFormats || []
        },
        positioningStrategies: {
          commonApproaches: parsedData.positioningStrategies?.commonApproaches || [],
          authorityMethods: parsedData.positioningStrategies?.authorityMethods || [],
          transformationPromises: parsedData.positioningStrategies?.transformationPromises || []
        },
        differentiationOpportunities: parsedData.differentiationOpportunities || [],
        strategicRecommendations: parsedData.strategicRecommendations || [],
        bestSalesPages: parsedData.bestSalesPages || [],
        topCreators: parsedData.topCreators || [],
        mostPromisingGap: parsedData.mostPromisingGap || '',
        recommendedPositioning: parsedData.recommendedPositioning || ''
      };

      console.log('Successfully parsed research data');
      setResearch(researchData);
    } catch (error: any) {
      console.error('Error conducting research:', error);
      console.error('Error details:', {
        message: error.message,
        stack: error.stack
      });

      const fallbackResearch: ResearchResult = {
      executiveSummary: `Unable to complete full market research for "${nicheName}". Please try again or contact support if the issue persists.`,

      competitors: [],

      primaryKeywords: [],
      longTailKeywords: [],
      keywordCategories: {
        problemAware: [],
        solutionAware: [],
        productAware: []
      },
      topQuestions: [],
      topPainPoints: [],
      emotionalTriggers: {
        fears: [],
        desires: [],
        transformations: []
      },
      marketGaps: {
        unaddressedNeeds: [],
        underservedPricePoints: [],
        missingDeliveryFormats: []
      },
      positioningStrategies: {
        commonApproaches: [],
        authorityMethods: [],
        transformationPromises: []
      },
      differentiationOpportunities: [],
      strategicRecommendations: [],
      bestSalesPages: [],
      topCreators: [],
      mostPromisingGap: "Research failed - please try again",
      recommendedPositioning: "Research failed - please try again"
      };

      setResearch(fallbackResearch);
    }
    setLoading(false);
  };

  const handleDownload = () => {
    if (research) {
      onDownloadPDF(research, nicheName);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#E9F1FA] via-white to-[#E9F1FA] flex items-center justify-center px-4">
        <div className="max-w-2xl w-full bg-white rounded-2xl shadow-2xl p-12 border border-[#00ABE4]/20 text-center">
          <Loader2 className="w-16 h-16 text-[#00ABE4] animate-spin mx-auto mb-6" />
          <h2 className="text-3xl font-bold text-[#1A3B5C] mb-4">
            Conducting Comprehensive Market Research
          </h2>
          <p className="text-gray-700 text-lg mb-4">
            I'm analyzing competitors, keywords, pain points, and market positioning for your selected niche...
          </p>
          <div className="text-left bg-[#00ABE4]/10 rounded-lg p-4 mt-6 border border-[#00ABE4]/20">
            <p className="text-[#1A3B5C] text-sm mb-2 font-semibold">Research in progress:</p>
            <ul className="text-gray-700 space-y-1 text-sm">
              <li>✓ Identifying successful competitors</li>
              <li>✓ Analyzing keyword opportunities</li>
              <li>✓ Researching customer pain points</li>
              <li>✓ Finding market gaps and positioning strategies</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  if (!research) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#E9F1FA] via-white to-[#E9F1FA] py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-2xl shadow-2xl p-8 md:p-12 border border-[#00ABE4]/20 mb-8">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold text-[#1A3B5C] mb-4">
                Comprehensive Niche Research
              </h1>
              <h2 className="text-2xl text-[#00ABE4] mb-4 font-bold">{nicheName}</h2>
            </div>
            <button
              onClick={handleDownload}
              className="bg-[#00ABE4] hover:bg-[#1A3B5C] text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 shadow-md hover:shadow-lg hover:scale-105 flex items-center gap-2"
            >
              <Download className="w-5 h-5" />
              Download PDF
            </button>
          </div>

          <div className="bg-[#00ABE4]/10 border-l-4 border-[#00ABE4] rounded-r-lg p-6 mb-8 shadow-sm">
            <h3 className="text-xl font-bold text-[#1A3B5C] mb-3">Executive Summary</h3>
            <p className="text-gray-700 leading-relaxed">
              {research.executiveSummary}
            </p>
          </div>
        </div>

        <div className="space-y-8">
          <section className="bg-white rounded-xl shadow-lg p-8 border border-[#00ABE4]/20">
            <h3 className="text-3xl font-bold text-[#1A3B5C] mb-6">Competitor Analysis</h3>
            <div className="space-y-6">
              {research.competitors.map((comp, idx) => (
                <div key={idx} className="bg-[#00ABE4]/5 rounded-lg p-6 border border-[#00ABE4]/20">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h4 className="text-2xl font-bold text-[#1A3B5C]">{comp.name}</h4>
                      <p className="text-[#1A3B5C] font-semibold">by {comp.creatorName}</p>
                    </div>
                    <span className="bg-[#05C3DD] text-white px-4 py-2 rounded-lg font-semibold shadow-md">
                      {comp.pricePoint}
                    </span>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-[#00ABE4] font-semibold mb-1">Main Promise:</p>
                      <p className="text-gray-700">{comp.mainPromise}</p>
                    </div>
                    <div>
                      <p className="text-[#00ABE4] font-semibold mb-1">Target Audience:</p>
                      <p className="text-gray-700">{comp.targetAudience}</p>
                    </div>
                    <div>
                      <p className="text-[#00ABE4] font-semibold mb-1">USP:</p>
                      <p className="text-gray-700">{comp.uniqueSellingProposition}</p>
                    </div>
                    <div>
                      <p className="text-[#00ABE4] font-semibold mb-1">Course Format:</p>
                      <p className="text-gray-700">{comp.courseFormat}</p>
                    </div>
                    <div>
                      <p className="text-[#00ABE4] font-semibold mb-1">Marketing Channels:</p>
                      <p className="text-gray-700">{comp.marketingChannels}</p>
                    </div>
                    <div>
                      <p className="text-[#00ABE4] font-semibold mb-1">Success Evidence:</p>
                      <p className="text-gray-700">{comp.successEvidence}</p>
                    </div>
                  </div>

                  <a
                    href={`https://${comp.salesPageUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 mt-4 text-[#00ABE4] hover:text-white transition"
                  >
                    Visit Sales Page <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white rounded-xl shadow-lg p-8 border border-[#00ABE4]/20">
            <h3 className="text-3xl font-bold text-[#1A3B5C] mb-6">Keyword Research</h3>

            <div className="mb-6">
              <h4 className="text-xl font-semibold text-[#00ABE4] mb-3">Primary Keywords</h4>
              <div className="flex flex-wrap gap-2">
                {research.primaryKeywords.map((keyword, idx) => (
                  <span key={idx} className="bg-[#05C3DD] text-white px-4 py-2 rounded-lg text-sm shadow-sm">
                    {keyword}
                  </span>
                ))}
              </div>
            </div>

            <div className="mb-6">
              <h4 className="text-xl font-semibold text-[#00ABE4] mb-3">Long-Tail Keywords</h4>
              <div className="grid md:grid-cols-2 gap-2">
                {research.longTailKeywords.map((keyword, idx) => (
                  <div key={idx} className="bg-[#00ABE4]/5 text-gray-700 px-4 py-2 rounded-lg text-sm border border-[#00ABE4]/20">
                    {keyword}
                  </div>
                ))}
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div className="bg-[#00ABE4]/5 rounded-lg p-4 border border-[#00ABE4]/20">
                <h5 className="font-semibold text-[#1A3B5C] mb-2">Problem-Aware</h5>
                <ul className="text-gray-700 text-sm space-y-1">
                  {research.keywordCategories.problemAware.map((kw, idx) => (
                    <li key={idx}>• {kw}</li>
                  ))}
                </ul>
              </div>
              <div className="bg-[#1A3B5C]/5 rounded-lg p-4 border border-[#1A3B5C]/20">
                <h5 className="font-semibold text-[#1A3B5C] mb-2">Solution-Aware</h5>
                <ul className="text-gray-700 text-sm space-y-1">
                  {research.keywordCategories.solutionAware.map((kw, idx) => (
                    <li key={idx}>• {kw}</li>
                  ))}
                </ul>
              </div>
              <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
                <h5 className="font-semibold text-[#1A3B5C] mb-2">Product-Aware</h5>
                <ul className="text-gray-700 text-sm space-y-1">
                  {research.keywordCategories.productAware.map((kw, idx) => (
                    <li key={idx}>• {kw}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section className="bg-white rounded-xl shadow-lg p-8 border border-[#00ABE4]/20">
            <h3 className="text-3xl font-bold text-[#1A3B5C] mb-6">Pain Point Analysis</h3>

            <div className="mb-6">
              <h4 className="text-xl font-semibold text-[#00ABE4] mb-3">Top Questions from Target Market</h4>
              <div className="space-y-3">
                {research.topQuestions.map((q, idx) => (
                  <div key={idx} className="bg-[#00ABE4]/5 rounded-lg p-4 border border-[#00ABE4]/20">
                    <p className="text-[#1A3B5C] font-medium mb-2">"{q.question}"</p>
                    <p className="text-[#1A3B5C] text-sm font-semibold">
                      Source: {q.source} • {q.engagement}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mb-6">
              <h4 className="text-xl font-semibold text-[#00ABE4] mb-3">Top Pain Points & Frustrations</h4>
              <ul className="space-y-2">
                {research.topPainPoints.map((pain, idx) => (
                  <li key={idx} className="bg-[#00ABE4]/5 text-gray-700 px-4 py-3 rounded-lg border border-[#00ABE4]/20">
                    {idx + 1}. {pain}
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                <h5 className="font-semibold text-[#1A3B5C] mb-3">Fears</h5>
                <ul className="text-gray-700 text-sm space-y-2">
                  {research.emotionalTriggers.fears.map((fear, idx) => (
                    <li key={idx}>• {fear}</li>
                  ))}
                </ul>
              </div>
              <div className="bg-[#00ABE4]/10 rounded-lg p-4 border border-[#00ABE4]/20">
                <h5 className="font-semibold text-[#1A3B5C] mb-3">Desires</h5>
                <ul className="text-gray-700 text-sm space-y-2">
                  {research.emotionalTriggers.desires.map((desire, idx) => (
                    <li key={idx}>• {desire}</li>
                  ))}
                </ul>
              </div>
              <div className="bg-[#00ABE4]/5 rounded-lg p-4 border border-[#00ABE4]/20">
                <h5 className="font-semibold text-[#1A3B5C] mb-3">Transformations</h5>
                <ul className="text-gray-700 text-sm space-y-2">
                  {research.emotionalTriggers.transformations.map((trans, idx) => (
                    <li key={idx}>• {trans}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section className="bg-white rounded-xl shadow-lg p-8 border border-[#00ABE4]/20">
            <h3 className="text-3xl font-bold text-[#1A3B5C] mb-6">Market Positioning Insights</h3>

            <div className="space-y-6">
              <div>
                <h4 className="text-xl font-semibold text-[#00ABE4] mb-3">Market Gaps Identified</h4>
                <div className="space-y-4">
                  <div className="bg-[#00ABE4]/5 rounded-lg p-4 border border-[#00ABE4]/20">
                    <p className="text-[#1A3B5C] font-medium mb-2">Unaddressed Needs:</p>
                    <ul className="text-gray-700 text-sm space-y-1">
                      {research.marketGaps.unaddressedNeeds.map((need, idx) => (
                        <li key={idx}>• {need}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-[#1A3B5C]/5 rounded-lg p-4 border border-[#1A3B5C]/20">
                    <p className="text-[#1A3B5C] font-medium mb-2">Underserved Price Points:</p>
                    <ul className="text-gray-700 text-sm space-y-1">
                      {research.marketGaps.underservedPricePoints.map((price, idx) => (
                        <li key={idx}>• {price}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
                    <p className="text-[#1A3B5C] font-medium mb-2">Missing Delivery Formats:</p>
                    <ul className="text-gray-700 text-sm space-y-1">
                      {research.marketGaps.missingDeliveryFormats.map((format, idx) => (
                        <li key={idx}>• {format}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-xl font-semibold text-[#00ABE4] mb-3">Differentiation Opportunities</h4>
                <ul className="space-y-2">
                  {research.differentiationOpportunities.map((opp, idx) => (
                    <li key={idx} className="bg-[#00ABE4]/5 text-gray-700 px-4 py-3 rounded-lg border border-[#00ABE4]/20">
                      {idx + 1}. {opp}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section className="bg-white rounded-xl shadow-lg p-8 border border-[#00ABE4]/20">
            <h3 className="text-3xl font-bold text-[#1A3B5C] mb-6">Strategic Recommendations</h3>
            <div className="space-y-4">
              {research.strategicRecommendations.map((rec, idx) => (
                <div key={idx} className="bg-gradient-to-r from-[#0A4D68] to-[#05C3DD] rounded-lg p-6 shadow-md">
                  <p className="text-white leading-relaxed">
                    <span className="font-bold text-[#00ABE4]">{idx + 1}.</span> {rec}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white rounded-xl shadow-lg p-8 border border-[#00ABE4]/20">
            <h3 className="text-3xl font-bold text-[#1A3B5C] mb-6">Final Deliverables</h3>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-[#00ABE4]/5 rounded-lg p-6 border border-[#00ABE4]/20">
                <h4 className="text-xl font-semibold text-[#00ABE4] mb-3">Most Promising Market Gap</h4>
                <p className="text-gray-700 leading-relaxed">
                  {research.mostPromisingGap}
                </p>
              </div>

              <div className="bg-[#1A3B5C]/5 rounded-lg p-6 border border-[#1A3B5C]/20">
                <h4 className="text-xl font-semibold text-[#00ABE4] mb-3">Recommended Positioning Strategy</h4>
                <p className="text-gray-700 leading-relaxed">
                  {research.recommendedPositioning}
                </p>
              </div>

              <div className="bg-[#00ABE4]/10 rounded-lg p-6 border border-[#00ABE4]/20">
                <h4 className="text-xl font-semibold text-[#00ABE4] mb-3">Top 5 Creators to Follow</h4>
                <ul className="space-y-2">
                  {research.topCreators.map((creator, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      <span className="text-gray-700">• {creator.name}</span>
                      {creator.platform === 'instagram' && creator.handle && (
                        <a
                          href={`https://instagram.com/${creator.handle.replace('@', '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#1A3B5C] hover:text-[#00ABE4] transition flex items-center gap-1 text-sm"
                        >
                          (@{creator.handle.replace('@', '')})
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </div>

        <div className="mt-8 flex flex-col items-center gap-4">
          <button
            onClick={handleDownload}
            className="bg-[#0A4D68] hover:bg-[#ff8c02] text-white font-bold text-lg py-4 px-12 rounded-lg transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105 flex items-center gap-3"
          >
            <Download className="w-6 h-6" />
            Download Complete Research Report (PDF)
          </button>

          {onContinue && (
            <button
              onClick={onContinue}
              className="bg-[#ff8c02] hover:bg-[#0A4D68] text-white font-bold text-lg py-4 px-12 rounded-lg transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105"
            >
              Continue to Section 2: Teaching AI Your Voice
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
