export interface Question {
  id: number;
  title: string;
  description: string;
  bullets: string[];
  subPrompts?: string[];
  encouragement: string;
}

export const questions: Question[] = [
  {
    id: 1,
    title: "Complete Work History",
    description: "Let's start with your work history. I want you to list EVERY job, role, and significant work experience you've ever had - and I mean everything.",
    bullets: [
      "Full-time careers and positions",
      "Part-time jobs (yes, even that weekend burger-flipping job)",
      "Volunteer work",
      "Caregiving roles (kids, elderly parents, relatives)",
      "Military service",
      "Running clubs or organizations",
      "Any role where you had responsibility for something or someone"
    ],
    subPrompts: [
      "What you did",
      "Roughly how long you did it",
      "What the biggest challenges were",
      "What you got really good at (think beyond the obvious job duties)"
    ],
    encouragement: "Don't worry about order or formatting - just brain dump everything. Your decades of experience are about to become your biggest business asset. Take your time with this one - it's the foundation of everything we'll build."
  },
  {
    id: 2,
    title: "Personal Interests and Hobbies",
    description: "Great work on that first question! Now let's dig into what you do when you're not working. Tell me about all your personal interests and spare time activities:",
    bullets: [
      "Hobbies you've pursued (past and present)",
      "Sports or physical activities you've been involved in",
      "Creative pursuits (art, music, writing, crafts)",
      "Home improvement or DIY projects",
      "Gardening, cooking, or other domestic skills",
      "Collections or things you've studied deeply",
      "Games you play (board games, video games, sports)",
      "Places you've traveled and what you learned"
    ],
    subPrompts: [
      "How long you've been doing it",
      "What level of skill you've reached",
      "Any teaching or helping others you've done",
      "Challenges you've solved or overcome",
      "Equipment, techniques, or shortcuts you've discovered"
    ],
    encouragement: "Remember, people pay good money to learn hobbies and interests from someone who's mastered them."
  },
  {
    id: 3,
    title: "What People Ask You About",
    description: "Here's where it gets interesting. What topics do people consistently come to you for advice about? Think about conversations with friends, family, neighbors, and coworkers:",
    bullets: [
      "Work-related questions colleagues ask you",
      "Personal situations friends seek your input on",
      "Technical problems people call you to solve",
      "Life advice family members request",
      "Recommendations people want from you",
      "Skills people admire and ask about"
    ],
    subPrompts: [
      "The specific questions or types of help people request",
      "How often this happens",
      "What makes them think of you for this particular issue",
      "The results people get when they follow your advice"
    ],
    encouragement: "This is gold - when people repeatedly ask your advice, that's market validation! Add it all and let's keep going."
  },
  {
    id: 4,
    title: "What You Research for Fun",
    description: "Now I want to know what naturally interests you. What subjects do you naturally gravitate toward when browsing online, reading, or watching videos?",
    bullets: [
      "Topics you Google out of curiosity",
      "YouTube channels you subscribe to",
      "Books or articles you read for pleasure",
      "Podcasts you listen to regularly",
      "Forums or online communities you participate in",
      "Magazines or websites you check frequently",
      "Social media accounts you follow for specific expertise"
    ],
    subPrompts: [
      "How long you've been interested in this subject",
      "How deep your knowledge goes",
      "Whether others know about your interest",
      "Any unique insights or perspectives you've developed"
    ],
    encouragement: "Your natural curiosity often points to your teaching sweet spot. Document it all!"
  },
  {
    id: 5,
    title: "Major Challenges You've Overcome",
    description: "This might be the most valuable question. Life has thrown you curveballs - these struggles often contain your most valuable teaching material. Think about:",
    bullets: [
      "Health challenges you've faced and conquered",
      "Financial difficulties you've navigated",
      "Relationship problems you've resolved",
      "Career setbacks you've recovered from",
      "Personal crises you've survived",
      "Bad habits you've broken",
      "Fears you've overcome",
      "Skills you've had to learn under pressure"
    ],
    subPrompts: [
      "What the situation was",
      "How you approached solving it",
      "What resources, strategies, or mindset shifts helped",
      "What you learned that others could benefit from",
      "How you're different/stronger because of it"
    ],
    encouragement: "People will pay premium prices to learn from someone who's walked through the fire. Don't hold back - add everything to your document."
  },
  {
    id: 6,
    title: "Your Positive Results and Wins",
    description: "Let's balance that out with your victories. Tell me about the positive results you've achieved - both big and small.",
    bullets: [
      "Career promotions or recognition you've earned",
      "Personal goals you've accomplished",
      "Relationships you've built or repaired",
      "Skills you've mastered",
      "Projects you've completed successfully",
      "Money you've saved or made through your knowledge",
      "Time you've saved yourself or others",
      "Problems you've solved for yourself or others"
    ],
    subPrompts: [
      "What specifically you accomplished",
      "The steps you took to get there",
      "What obstacles you had to overcome",
      "What others could learn from your approach"
    ],
    encouragement: "Success stories sell courses. People want to learn from winners. Document your wins!"
  },
  {
    id: 7,
    title: "The Three Golden Questions",
    description: "These three questions often reveal the most profitable course ideas. Take your time with them:",
    bullets: [
      "1. What do people frequently ask for your help with? Think beyond formal requests - include casual comments like 'You're so good at...' or 'How do you always manage to...'",
      "2. What was once really hard for you but is now easy? These represent skills you've developed that beginners desperately need to learn.",
      "3. What do you wish you had known 20 years ago? Your hindsight is incredibly valuable to people just starting their journey."
    ],
    subPrompts: [],
    encouragement: "These questions often unlock the million-dollar course idea. Really dig deep, add your answers to your document, then let's continue."
  },
  {
    id: 8,
    title: "Your Contrarian Views",
    description: "Sometimes the most valuable courses challenge conventional wisdom. What popular approaches or 'common sense' advice do you disagree with?",
    bullets: [
      "Popular approaches in your field that you think are wrong",
      "'Common sense' advice that doesn't actually work",
      "Better ways you've discovered to do common tasks",
      "Myths or misconceptions you could debunk",
      "Shortcuts or unconventional methods you use",
      "Different perspectives based on your background or experience"
    ],
    subPrompts: [
      "What conventional wisdom you disagree with",
      "Why your approach is better",
      "Evidence or results that support your viewpoint"
    ],
    encouragement: "Contrarian courses often dominate the market. If you do things differently and get better results, that's course gold. Add it to your document!"
  },
  {
    id: 9,
    title: "Teaching and Mentoring Experiences",
    description: "Even informal teaching counts here. Think about times you've taught or helped others learn:",
    bullets: [
      "Trained new employees or colleagues",
      "Helped friends or family learn something",
      "Coached or mentored someone",
      "Led workshops or presentations",
      "Answered questions in online forums",
      "Shared knowledge informally at social gatherings",
      "Guided someone through a difficult situation"
    ],
    subPrompts: [
      "What you taught or helped with",
      "How you explained complex concepts simply",
      "What teaching methods worked best",
      "The results your 'students' achieved",
      "What you enjoyed about the teaching process"
    ],
    encouragement: "Teaching experience proves you can transfer knowledge effectively. That's exactly what course creation is about. Document it all!"
  },
  {
    id: 10,
    title: "Your Unique Advantages",
    description: "Your most valuable expertise often comes from unique combinations. What makes your perspective special?",
    bullets: [
      "Unique combinations of skills you possess",
      "How your background gives you advantages others don't have",
      "Crossover knowledge from different industries or interests",
      "Ways you apply knowledge from one area to solve problems in another",
      "Your particular demographic advantages (age, gender, location, background)"
    ],
    subPrompts: [
      "What makes your perspective unique",
      "How your combination of experiences creates special insights",
      "Problems you can solve that others can't because of your specific background"
    ],
    encouragement: "Your uniqueness is your unfair advantage. Document what makes you special!"
  },
  {
    id: 11,
    title: "Recognition and Validation",
    description: "Recognition from others proves your expertise has value. What compliments and thanks have you received?",
    bullets: [
      "Compliments about your abilities",
      "Thank you messages or notes you've gotten",
      "Recognition or awards you've earned",
      "Times people said 'I couldn't have done this without you'",
      "Feedback about how you've helped or influenced someone",
      "Comments about your natural talents or acquired skills"
    ],
    subPrompts: [
      "Specific compliments or recognition you've received",
      "What these comments tell you about your strengths",
      "Patterns in the type of appreciation you get"
    ],
    encouragement: "This is market validation in its purest form. Add it all to your document!"
  },
  {
    id: 12,
    title: "Your Ideal Students",
    description: "Who would benefit most from your knowledge? Think about your ideal students:",
    bullets: [
      "People in situations you used to be in",
      "Beginners in your areas of expertise",
      "People facing challenges you've overcome",
      "Demographics similar to yours but earlier in their journey",
      "People with specific problems you know how to solve",
      "Groups you have natural empathy for because of shared experiences"
    ],
    subPrompts: [
      "What type of person you'd most enjoy helping",
      "Who would get the most value from your expertise",
      "What problems you're passionate about solving for others"
    ],
    encouragement: "Knowing your ideal student is crucial for course success. Add your thoughts to your document!"
  },
  {
    id: 13,
    title: "Pattern Recognition and Course Ideas",
    description: "Now for the fun part! Looking at everything you've written, let's identify patterns:",
    bullets: [
      "Which topics come up repeatedly across different questions?",
      "Where do you see the strongest combinations of expertise, demand, and passion?",
      "What knowledge do you have that others clearly need?",
      "Which of your experiences could help the most people?",
      "What would you be excited to teach?"
    ],
    subPrompts: [
      "List 5-10 potential mini-course ideas based on your answers",
      "Don't worry about whether they're 'good enough' - just capture ideas",
      "Think small and specific rather than broad topics"
    ],
    encouragement: "This is where your goldmine starts to reveal itself. Add your course ideas to your document!"
  },
  {
    id: 14,
    title: "Final Mindset Check",
    description: "Almost there! Let's do a final reflection:",
    bullets: [
      "What surprised you most about going through this process?",
      "Which of your experiences or knowledge areas do you now see as more valuable?",
      "What limiting beliefs about your expertise are you ready to let go of?",
      "How motivated are you feeling about creating a course?",
      "What would achieving $5,000-$10,000 per month mean for your life?",
      "Are you ready to commit to turning your knowledge into income?"
    ],
    subPrompts: [
      "Your level of excitement about this opportunity",
      "Any remaining doubts or concerns",
      "What support you feel you'd need to succeed",
      "Your commitment to moving forward"
    ],
    encouragement: "Add these final reflections to your document. Once you've completed this last question, you'll be ready to download your complete Knowledge Extraction PDF!"
  }
];
