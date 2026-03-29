import { useState, useEffect } from 'react';
import { BookOpen, Mic, Lock } from 'lucide-react';
import { getUserProgress, updateCurrentSection, type UserProgress } from '../utils/userProgress';

interface SectionSelectorProps {
  userEmail: string;
  onSectionSelect: (section: number) => void;
}

interface Section {
  id: number;
  title: string;
  description: string;
  icon: typeof BookOpen;
  available: boolean;
  completed: boolean;
}

export function SectionSelector({ userEmail, onSectionSelect }: SectionSelectorProps) {
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProgress();
  }, [userEmail]);

  const loadProgress = async () => {
    setLoading(true);
    const userProgress = await getUserProgress(userEmail);
    setProgress(userProgress);
    setLoading(false);
  };

  const handleSectionClick = async (sectionId: number, available: boolean) => {
    if (!available) return;

    await updateCurrentSection(userEmail, sectionId);
    onSectionSelect(sectionId);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#E9F1FA] to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00ABE4] mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your progress...</p>
        </div>
      </div>
    );
  }

  const sections: Section[] = [
    {
      id: 1,
      title: 'Knowledge Extraction & Niche Selection',
      description: 'Discover your expertise and find your perfect niche',
      icon: BookOpen,
      available: true,
      completed: progress?.section_1_completed || false
    },
    {
      id: 2,
      title: 'AI Tone Learning',
      description: 'Teach Claude AI to speak in your unique voice',
      icon: Mic,
      available: true,
      completed: progress?.section_2_completed || false
    },
    {
      id: 3,
      title: 'Coming Soon',
      description: 'More features coming soon',
      icon: Lock,
      available: false,
      completed: false
    },
    {
      id: 4,
      title: 'Coming Soon',
      description: 'More features coming soon',
      icon: Lock,
      available: false,
      completed: false
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#E9F1FA] via-white to-[#E9F1FA]">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-[#1A3B5C] mb-4">
            Mini Course Magic
          </h1>
          <p className="text-xl text-gray-700">
            Choose a section to continue your journey
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {sections.map((section) => {
            const Icon = section.icon;
            const isLocked = !section.available;

            return (
              <button
                key={section.id}
                onClick={() => handleSectionClick(section.id, section.available)}
                disabled={isLocked}
                className={`
                  relative p-8 rounded-xl text-left transition-all duration-200
                  ${isLocked
                    ? 'bg-gray-100 cursor-not-allowed opacity-60'
                    : 'bg-white hover:shadow-xl hover:-translate-y-1 cursor-pointer shadow-lg border border-[#00ABE4]/10'
                  }
                  ${section.completed ? 'ring-2 ring-[#00ABE4]' : ''}
                `}
              >
                {section.completed && (
                  <div className="absolute top-4 right-4 bg-green-500 text-white text-xs px-3 py-1 rounded-full font-semibold">
                    Completed
                  </div>
                )}

                <div className="flex items-start gap-4">
                  <div className={`
                    p-4 rounded-lg
                    ${isLocked ? 'bg-gray-200' : 'bg-[#00ABE4]/10'}
                  `}>
                    <Icon className={`w-8 h-8 ${isLocked ? 'text-gray-400' : 'text-[#00ABE4]'}`} />
                  </div>

                  <div className="flex-1">
                    <h3 className={`text-xl font-bold mb-2 ${isLocked ? 'text-gray-400' : 'text-[#1A3B5C]'}`}>
                      {section.title}
                    </h3>
                    <p className={`${isLocked ? 'text-gray-400' : 'text-gray-600'}`}>
                      {section.description}
                    </p>
                  </div>
                </div>

                {isLocked && (
                  <div className="mt-4 flex items-center gap-2 text-gray-500 text-sm">
                    <Lock className="w-4 h-4" />
                    <span>Coming soon</span>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-8 text-center text-sm text-gray-500">
          <p>Your progress is automatically saved</p>
        </div>
      </div>
    </div>
  );
}
