import jsPDF from 'jspdf';
import type { ResearchResult } from '../types/niche';

export function generateResearchPDF(userName: string, nicheName: string, research: ResearchResult): { blob: Blob; fileName: string } {
  const pdf = new jsPDF();
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 20;
  const maxWidth = pageWidth - (margin * 2);
  let yPosition = margin;

  const addNewPageIfNeeded = (requiredSpace: number) => {
    if (yPosition + requiredSpace > pageHeight - margin) {
      pdf.addPage();
      yPosition = margin;
      return true;
    }
    return false;
  };

  const addText = (text: string, fontSize: number, style: 'normal' | 'bold' = 'normal', color: [number, number, number] = [0, 0, 0]) => {
    pdf.setFontSize(fontSize);
    pdf.setFont('helvetica', style);
    pdf.setTextColor(color[0], color[1], color[2]);
    const lines = pdf.splitTextToSize(text, maxWidth);
    const lineHeight = fontSize * 0.35;
    const totalHeight = lines.length * lineHeight;

    addNewPageIfNeeded(totalHeight + 5);

    lines.forEach((line: string) => {
      pdf.text(line, margin, yPosition);
      yPosition += lineHeight;
    });
    yPosition += 5;
  };

  const addSection = (title: string) => {
    addNewPageIfNeeded(30);
    yPosition += 5;
    pdf.setFillColor(10, 77, 104);
    pdf.rect(margin - 5, yPosition - 8, maxWidth + 10, 12, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'bold');
    pdf.text(title, margin, yPosition);
    pdf.setTextColor(0, 0, 0);
    yPosition += 15;
  };

  pdf.setFillColor(10, 77, 104);
  pdf.rect(0, 0, pageWidth, 70, 'F');

  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(20);
  pdf.setFont('helvetica', 'bold');
  pdf.text('Comprehensive Niche Research', margin, 22);

  pdf.setFontSize(14);
  pdf.setTextColor(5, 195, 221);
  const titleLines = pdf.splitTextToSize(nicheName, maxWidth);
  let titleY = 35;
  titleLines.forEach((line: string) => {
    pdf.text(line, margin, titleY);
    titleY += 6;
  });

  pdf.setFontSize(9);
  pdf.setTextColor(255, 255, 255);
  pdf.text(`Prepared for: ${userName}`, margin, titleY + 6);

  yPosition = 85;

  addSection('EXECUTIVE SUMMARY');
  pdf.setTextColor(0, 0, 0);
  addText(research.executiveSummary, 10);

  addSection('COMPETITOR ANALYSIS');
  research.competitors.forEach((comp, idx) => {
    addNewPageIfNeeded(60);

    pdf.setFillColor(224, 247, 250);
    pdf.rect(margin - 5, yPosition, maxWidth + 10, 8, 'F');
    pdf.setTextColor(10, 77, 104);
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    pdf.text(`${idx + 1}. ${comp.name} by ${comp.creatorName}`, margin, yPosition + 5);
    yPosition += 12;

    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(9);
    pdf.setFont('helvetica', 'normal');

    addText(`Price: ${comp.pricePoint}`, 9);
    addText(`Main Promise: ${comp.mainPromise}`, 9);
    addText(`Target Audience: ${comp.targetAudience}`, 9);
    addText(`USP: ${comp.uniqueSellingProposition}`, 9);
    addText(`Format: ${comp.courseFormat}`, 9);
    addText(`Marketing: ${comp.marketingChannels}`, 9);
    addText(`Evidence: ${comp.successEvidence}`, 9);
    yPosition += 3;
  });

  addSection('KEYWORD RESEARCH');
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(255, 140, 2);
  pdf.text('Primary Keywords:', margin, yPosition);
  yPosition += 7;
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(0, 0, 0);
  research.primaryKeywords.forEach(keyword => {
    addText(`• ${keyword}`, 9);
  });

  yPosition += 5;
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(255, 140, 2);
  pdf.text('Long-Tail Keywords:', margin, yPosition);
  yPosition += 7;
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(0, 0, 0);
  research.longTailKeywords.slice(0, 5).forEach(keyword => {
    addText(`• ${keyword}`, 9);
  });

  addSection('TOP CUSTOMER QUESTIONS');
  research.topQuestions.forEach((q, idx) => {
    addNewPageIfNeeded(25);
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(10, 77, 104);
    pdf.text(`${idx + 1}. "${q.question}"`, margin, yPosition);
    yPosition += 5;
    pdf.setFontSize(8);
    pdf.setFont('helvetica', 'italic');
    pdf.setTextColor(100, 100, 100);
    pdf.text(`Source: ${q.source} • ${q.engagement}`, margin + 3, yPosition);
    yPosition += 8;
  });

  addSection('TOP PAIN POINTS');
  research.topPainPoints.slice(0, 7).forEach((pain, idx) => {
    addText(`${idx + 1}. ${pain}`, 9);
  });

  addSection('EMOTIONAL TRIGGERS');
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(255, 140, 2);
  pdf.text('Fears:', margin, yPosition);
  yPosition += 7;
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(0, 0, 0);
  research.emotionalTriggers.fears.slice(0, 3).forEach(fear => {
    addText(`• ${fear}`, 9);
  });

  yPosition += 3;
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(255, 140, 2);
  pdf.text('Desires:', margin, yPosition);
  yPosition += 7;
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(0, 0, 0);
  research.emotionalTriggers.desires.slice(0, 3).forEach(desire => {
    addText(`• ${desire}`, 9);
  });

  addSection('MARKET GAPS & OPPORTUNITIES');
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(255, 140, 2);
  pdf.text('Unaddressed Needs:', margin, yPosition);
  yPosition += 7;
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(0, 0, 0);
  research.marketGaps.unaddressedNeeds.forEach(need => {
    addText(`• ${need}`, 9);
  });

  yPosition += 5;
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(255, 140, 2);
  pdf.text('Differentiation Opportunities:', margin, yPosition);
  yPosition += 7;
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(0, 0, 0);
  research.differentiationOpportunities.slice(0, 3).forEach(opp => {
    addText(`• ${opp}`, 9);
  });

  addSection('STRATEGIC RECOMMENDATIONS');
  research.strategicRecommendations.forEach((rec, idx) => {
    addNewPageIfNeeded(20);
    pdf.setFillColor(5, 195, 221);
    pdf.circle(margin + 3, yPosition - 2, 2, 'F');
    pdf.setTextColor(0, 0, 0);
    const recLines = pdf.splitTextToSize(rec, maxWidth - 10);
    recLines.forEach((line: string) => {
      pdf.text(line, margin + 8, yPosition);
      yPosition += 5;
    });
    yPosition += 3;
  });

  addSection('FINAL RECOMMENDATIONS');

  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(255, 140, 2);
  pdf.text('Most Promising Market Gap:', margin, yPosition);
  yPosition += 7;
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(0, 0, 0);
  addText(research.mostPromisingGap, 9);

  yPosition += 3;
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(255, 140, 2);
  pdf.text('Recommended Positioning:', margin, yPosition);
  yPosition += 7;
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(0, 0, 0);
  addText(research.recommendedPositioning, 9);

  yPosition += 5;
  pdf.setFontSize(11);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(255, 140, 2);
  pdf.text('Top Creators to Study:', margin, yPosition);
  yPosition += 7;
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(0, 0, 0);
  research.topCreators.forEach(creator => {
    const instagramLink = creator.platform === 'instagram' && creator.handle
      ? ` (@${creator.handle.replace('@', '')} on Instagram)`
      : '';
    addText(`• ${creator.name}${instagramLink}`, 9);
  });

  pdf.setFillColor(10, 77, 104);
  pdf.rect(0, pageHeight - 15, pageWidth, 15, 'F');
  pdf.setTextColor(5, 195, 221);
  pdf.setFontSize(8);
  pdf.text('Generated by Mini Course Magic - Market Research Report', pageWidth / 2, pageHeight - 7, { align: 'center' });

  const fileName = `${nicheName.replace(/[^a-z0-9]/gi, '_')}_Market_Research.pdf`;
  const blob = pdf.output('blob');
  return { blob, fileName };
}
