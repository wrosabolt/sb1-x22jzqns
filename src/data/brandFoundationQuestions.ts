export interface BrandQuestion {
  id: number;
  section: string;
  question: string;
  placeholder: string;
  helpText?: string;
}

export const brandFoundationQuestions: BrandQuestion[] = [
  {
    id: 1,
    section: "SECTION 1 - WHAT YOU DO & HOW YOU HELP PEOPLE",
    question: "What's your main expertise and how do you actually help people get results?",
    placeholder: "What do you teach or do that creates real change in people's lives?",
    helpText: "Be specific about the transformation you provide"
  },
  {
    id: 2,
    section: "SECTION 1 - WHAT YOU DO & HOW YOU HELP PEOPLE",
    question: "What specific, measurable wins have you achieved for yourself or your clients?",
    placeholder: "Money made, time saved, problems solved, transformations created, etc.",
    helpText: "Real numbers and concrete examples work best here"
  },
  {
    id: 3,
    section: "SECTION 1 - WHAT YOU DO & HOW YOU HELP PEOPLE",
    question: "When someone asks \"What makes you different from everyone else doing this?\" - what's your answer?",
    placeholder: "Special tools, unique process, particular focus, different approach, etc.",
    helpText: "What's your unique selling proposition?"
  },
  {
    id: 4,
    section: "SECTION 2 - YOUR PERFECT CUSTOMER",
    question: "If you could only get paid AFTER delivering results, who would you be confident helping?",
    placeholder: "Who's so ideal for you that taking that risk would be a no-brainer?",
    helpText: "This helps define your most ideal client"
  },
  {
    id: 5,
    section: "SECTION 2 - YOUR PERFECT CUSTOMER",
    question: "What's happening in their life when they first find you?",
    placeholder: "What are they currently doing? What have they tried before? Where are they stuck right now?",
    helpText: "Paint the picture of their current situation"
  },
  {
    id: 6,
    section: "SECTION 2 - YOUR PERFECT CUSTOMER",
    question: "Who should definitely NOT work with you?",
    placeholder: "Be honest - this is as important as knowing who you DO help",
    helpText: "Knowing who you DON'T serve is crucial"
  },
  {
    id: 7,
    section: "SECTION 3 - WHAT THEY'RE TRYING TO ACHIEVE",
    question: "What specific, measurable outcome do they want?",
    placeholder: "Actual numbers - dollars, time, results they can point to",
    helpText: "Be as specific as possible with metrics"
  },
  {
    id: 8,
    section: "SECTION 3 - WHAT THEY'RE TRYING TO ACHIEVE",
    question: "If they're successful with you in 3-6 months, what does their life look like?",
    placeholder: "Paint the picture of their transformation",
    helpText: "Describe the after state in detail"
  },
  {
    id: 9,
    section: "SECTION 3 - WHAT THEY'RE TRYING TO ACHIEVE",
    question: "How will they know they've truly \"made it\"?",
    placeholder: "What changes in their daily life, confidence, situation?",
    helpText: "What are the tangible indicators of success?"
  },
  {
    id: 10,
    section: "SECTION 4 - WHAT THEY REALLY WANT (THE EMOTIONAL STUFF)",
    question: "Beyond the practical results, what are they emotionally craving?",
    placeholder: "Freedom, security, confidence, respect, peace of mind, etc.",
    helpText: "Dig into the emotional drivers"
  },
  {
    id: 11,
    section: "SECTION 4 - WHAT THEY REALLY WANT (THE EMOTIONAL STUFF)",
    question: "What kind of person do they want to become?",
    placeholder: "How do they want to see themselves? How do they want others to see them?",
    helpText: "Identity transformation is powerful"
  },
  {
    id: 12,
    section: "SECTION 4 - WHAT THEY REALLY WANT (THE EMOTIONAL STUFF)",
    question: "What would success give them that they don't have now?",
    placeholder: "Time, respect, financial security, lifestyle changes, etc.",
    helpText: "What's the real prize they're after?"
  },
  {
    id: 13,
    section: "SECTION 5 - WHAT'S HOLDING THEM BACK",
    question: "What's actually stopping them from succeeding on their own?",
    placeholder: "Knowledge gaps, time constraints, confidence issues, resource limitations?",
    helpText: "Identify the real obstacles"
  },
  {
    id: 14,
    section: "SECTION 5 - WHAT'S HOLDING THEM BACK",
    question: "What daily frustrations and struggles do they face with this problem?",
    placeholder: "The stuff that keeps them up at night or ruins their day",
    helpText: "What's the daily pain they experience?"
  },
  {
    id: 15,
    section: "SECTION 5 - WHAT'S HOLDING THEM BACK",
    question: "What do they believe about this topic that's actually sabotaging them?",
    placeholder: "Wrong assumptions, limiting beliefs, myths they've bought into",
    helpText: "What false beliefs are holding them back?"
  },
  {
    id: 16,
    section: "SECTION 6 - WHY THEY SHOULD LISTEN TO YOU",
    question: "What makes you the right person to teach this?",
    placeholder: "Your background, story, credentials, unique experience or perspective",
    helpText: "Establish your authority and credibility"
  },
  {
    id: 17,
    section: "SECTION 6 - WHY THEY SHOULD LISTEN TO YOU",
    question: "What's your own transformation story?",
    placeholder: "Where you started vs. where you are now - give me the details",
    helpText: "Your personal journey builds connection"
  },
  {
    id: 18,
    section: "SECTION 6 - WHY THEY SHOULD LISTEN TO YOU",
    question: "What results have you helped others achieve?",
    placeholder: "Real examples with numbers, stories, specific transformations",
    helpText: "Social proof is incredibly powerful"
  },
  {
    id: 19,
    section: "SECTION 7 - WHAT YOU'RE SELLING",
    question: "What do you offer or want to offer?",
    placeholder: "If you've got existing sales copy, paste the whole thing here. If not, describe your program, course, coaching, or service - even if it's still rough around the edges.",
    helpText: "Be as detailed as possible about your offers"
  },
  {
    id: 20,
    section: "SECTION 8 - HOW YOU COMMUNICATE",
    question: "Name 2-3 people whose communication style you admire or want to copy. What specifically do you like about how they talk to their audience?",
    placeholder: "Consider using a combination of David Ogilvy and Frank Kern, or choose your own communication heroes",
    helpText: "This helps AI understand your aspirational style"
  },
  {
    id: 21,
    section: "SECTION 8 - HOW YOU COMMUNICATE",
    question: "Explain your main topic like you're chatting with a mate over coffee.",
    placeholder: "Write naturally - don't try to sound fancy or \"professional.\" Or just hit voice-to-text and talk freely for 2 minutes.",
    helpText: "Show your natural voice and personality"
  },
  {
    id: 22,
    section: "SECTION 8 - HOW YOU COMMUNICATE",
    question: "Got any content you're proud of?",
    placeholder: "Paste 2-3 examples here - emails, social posts, blog articles, whatever shows your natural voice.",
    helpText: "Real samples help AI learn your patterns"
  }
];
