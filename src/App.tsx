import { useState } from 'react';
import { LicenseCheck } from './components/LicenseCheck';
import { SectionSelector } from './components/SectionSelector';
import { KnowledgeExtraction } from './components/KnowledgeExtraction';
import { NicheSuggestion } from './components/NicheSuggestion';
import { NicheResearch } from './components/NicheResearch';
import { BrandFoundationBuilder } from './components/BrandFoundationBuilder';
import { generateResearchPDF } from './utils/researchPdfGenerator';
import { savePDFToStorage } from './utils/pdfStorage';
import { updateSectionProgress } from './utils/userProgress';
import type { ResearchResult } from './types/niche';

type AppStep = 'section-select' | 'assessment' | 'niche-suggestion' | 'niche-research' | 'brand-foundation';

function App() {
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState<AppStep>('section-select');
  const [currentSection, setCurrentSection] = useState<number>(1);
  const [assessmentId, setAssessmentId] = useState<string>('');
  const [userName, setUserName] = useState<string>('');
  const [responses, setResponses] = useState<Record<number, string>>({});
  const [selectedNicheId, setSelectedNicheId] = useState<string>('');
  const [selectedNicheName, setSelectedNicheName] = useState<string>('');

  const handleLoginSuccess = (email: string) => {
    console.log('User logged in successfully:', email);
    setUserEmail(email);
  };

  const handleSectionSelect = (sectionId: number) => {
    console.log('Section selected:', sectionId);
    setCurrentSection(sectionId);

    if (sectionId === 1) {
      setCurrentStep('assessment');
    } else if (sectionId === 2) {
      setCurrentStep('brand-foundation');
    }
  };

  const handleBackToSections = () => {
    setCurrentStep('section-select');
  };

  const handleAssessmentComplete = (id: string, name: string, userResponses: Record<number, string>) => {
    console.log('Assessment complete!', { id, name, responseCount: Object.keys(userResponses).length });
    setAssessmentId(id);
    setUserName(name);
    setResponses(userResponses);
    setCurrentStep('niche-suggestion');
  };

  const handleNicheSelected = (nicheId: string, nicheName: string) => {
    console.log('Niche selected:', { nicheId, nicheName });
    setSelectedNicheId(nicheId);
    setSelectedNicheName(nicheName);
    setCurrentStep('niche-research');
  };

  const handleDownloadResearchPDF = async (research: ResearchResult, nicheName: string) => {
    console.log('Generating research PDF...');
    try {
      const { blob, fileName } = generateResearchPDF(userName, nicheName, research);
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

      if (userEmail) {
        const saveResult = await savePDFToStorage({
          userEmail,
          userName,
          documentType: 'niche_research',
          fileName,
          pdfBlob: blob,
          nicheSelectionId: selectedNicheId || undefined,
        });

        if (!saveResult.success) {
          console.error('Failed to save research PDF to storage:', saveResult.error);
        } else {
          await updateSectionProgress(userEmail, 1, true);
          console.log('Section 1 marked as completed');
        }
      }
    } catch (error) {
      console.error('Error in handleDownloadResearchPDF:', error);
      alert('Failed to download PDF. Please try again.');
    }
  };

  const handleContinueToSection2 = () => {
    console.log('Continuing to Section 2: Brand Foundation');
    setCurrentStep('brand-foundation');
  };

  return (
    <LicenseCheck onLoginSuccess={handleLoginSuccess}>
      {userEmail && (
        <>
          {currentStep === 'section-select' && (
            <SectionSelector
              userEmail={userEmail}
              onSectionSelect={handleSectionSelect}
            />
          )}

          {currentStep === 'assessment' && (
            <KnowledgeExtraction
              userEmail={userEmail}
              onComplete={handleAssessmentComplete}
            />
          )}

          {currentStep === 'niche-suggestion' && (
            <NicheSuggestion
              userName={userName}
              responses={responses}
              assessmentId={assessmentId}
              userEmail={userEmail}
              onNicheSelected={handleNicheSelected}
            />
          )}

          {currentStep === 'niche-research' && (
            <NicheResearch
              nicheId={selectedNicheId}
              nicheName={selectedNicheName}
              userEmail={userEmail}
              onDownloadPDF={handleDownloadResearchPDF}
              onContinue={handleContinueToSection2}
            />
          )}

          {currentStep === 'brand-foundation' && (
            <BrandFoundationBuilder
              userEmail={userEmail}
              onBackToSections={handleBackToSections}
            />
          )}
        </>
      )}
    </LicenseCheck>
  );
}

export default App;
