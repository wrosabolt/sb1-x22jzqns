import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import Anthropic from "npm:@anthropic-ai/sdk@^0.27.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface RequestBody {
  userName: string;
  responses: Record<number, string>;
  questions: Array<{
    id: number;
    section: string;
    question: string;
  }>;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    console.log('=== Edge Function Started ===');
    console.log('Environment check:');
    console.log('- ANTHROPIC_API_KEY exists:', !!Deno.env.get("ANTHROPIC_API_KEY"));
    console.log('- ANTHROPIC_API_KEY length:', Deno.env.get("ANTHROPIC_API_KEY")?.length || 0);

    const anthropicApiKey = Deno.env.get("ANTHROPIC_API_KEY");

    if (!anthropicApiKey) {
      console.error('ANTHROPIC_API_KEY not found in environment');
      throw new Error("ANTHROPIC_API_KEY is required for generating copywriting documents. Claude produces the best results for brand voice training.");
    }

    console.log('API Key found, proceeding with generation...');

    const { userName, responses, questions }: RequestBody = await req.json();

    if (!userName || !responses || !questions) {
      return new Response(
        JSON.stringify({ error: "Missing required fields: userName, responses, or questions" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const prompt = `You are an expert business consultant and copywriting trainer. You've just conducted an in-depth interview with ${userName} about their business, expertise, customers, and communication style.

Your task is to compile all of this information into a comprehensive Brand Foundation Document that can be used to train AI (like Claude) to write exactly like ${userName} and understand their business deeply.

Here are all the interview questions and ${userName}'s responses:

${questions.map((q) => {
  const answer = responses[q.id] || '[No response provided]';
  return `${q.section}\nQuestion ${q.id}: ${q.question}\nAnswer: ${answer}`;
}).join('\n\n')}

Now, create a comprehensive Brand Foundation Document with the following structure:

# BRAND FOUNDATION DOCUMENT FOR ${userName.toUpperCase()}

## EXECUTIVE SUMMARY
[Write a compelling 2-3 paragraph overview of ${userName}'s business, unique value proposition, and ideal customer]

## CORE BUSINESS FOUNDATION

### What ${userName} Does & How They Help
[Synthesize their expertise, unique method, and measurable results]

### Ideal Customer Profile
[Paint a detailed picture of who they serve, including demographics, psychographics, current situation, and who they DON'T serve]

### Customer Goals & Desired Outcomes
[Detail both the practical measurable outcomes AND the emotional transformation customers are seeking]

## CUSTOMER PSYCHOLOGY

### What They Really Want (Emotional Drivers)
[Dive deep into the emotional cravings, identity transformation, and lifestyle changes customers desire]

### What's Holding Them Back
[Identify obstacles, daily frustrations, limiting beliefs, and misconceptions that sabotage success]

## CREDIBILITY & AUTHORITY

### ${userName}'s Story & Credentials
[Share their transformation story, credentials, and what makes them uniquely qualified]

### Proven Results
[Highlight specific results ${userName} has achieved for themselves and others, with concrete examples]

## OFFERS & SOLUTIONS

### What ${userName} Offers
[Describe their programs, courses, coaching, or services in detail]

## COMMUNICATION STYLE & VOICE

### Admired Communication Styles
[Note the communication heroes they want to emulate and why]

### ${userName}'s Natural Voice
[Capture their authentic communication patterns, phrases, and personality]

### Voice Examples
[Include any content samples they provided that demonstrate their natural style]

## WRITING GUIDELINES FOR AI

When writing as ${userName}, always:
- [List 5-7 specific guidelines based on their communication style]
- [Include tone, language patterns, what to avoid, etc.]

## KEY MESSAGING FRAMEWORKS

### Core Value Propositions
[Distill 3-5 key value propositions that can be used across all content]

### Common Objections & Responses
[Anticipate common objections and how ${userName} would address them]

### Proof Points & Social Proof
[Summarize key statistics, testimonials, and results to reference]

---

Make this document comprehensive, specific, and actionable. This will be the single source of truth for training AI to understand ${userName}'s business and write in their voice.

Be thorough but organized. Use clear headings and bullet points where appropriate. This document should be 2000-3000 words and capture everything needed to make AI write like ${userName}.`;

    console.log('Using Claude API for brand foundation document...');
    console.log('Initializing Anthropic SDK...');

    const anthropic = new Anthropic({
      apiKey: anthropicApiKey,
    });

    console.log('Sending request to Claude API with model: claude-sonnet-4-20250514');

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 8000,
      temperature: 1,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    console.log('Received response from Claude API');

    const content = message.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type from Claude');
    }

    const document = content.text;
    console.log('Foundation document generated successfully with Claude');

    return new Response(
      JSON.stringify({ document }),
      {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error: any) {
    console.error('=== Error generating foundation document ===');
    console.error('Error type:', error.constructor.name);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    console.error('Full error:', JSON.stringify(error, null, 2));

    let errorMessage = 'Failed to generate foundation document';
    let statusCode = 500;

    if (error.message?.includes('API key') || error.message?.includes('api_key') || error.status === 401) {
      errorMessage = 'ANTHROPIC_API_KEY is not configured. Please add it to your Supabase Edge Function secrets.';
      console.error('API Key issue detected - status:', error.status);
      statusCode = 500;
    } else if (error.message?.includes('rate_limit') || error.message?.includes('quota')) {
      errorMessage = 'API rate limit exceeded. Please try again in a few moments';
      statusCode = 429;
    } else if (error.message?.includes('overloaded')) {
      errorMessage = 'AI service is currently overloaded. Please try again in a moment';
      statusCode = 503;
    } else if (error.message) {
      errorMessage = error.message;
    }

    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        status: statusCode,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});