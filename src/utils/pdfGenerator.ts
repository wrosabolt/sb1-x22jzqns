import { jsPDF } from 'jspdf';
import { Question } from '../data/questions';

export async function generatePDF(
  userName: string,
  responses: Record<number, string>,
  questions: Question[]
): Promise<{ blob: Blob; fileName: string }> {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const maxWidth = pageWidth - (margin * 2);
  let yPosition = margin;

  const currentDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text('Knowledge Extraction', pageWidth / 2, yPosition, { align: 'center' });
  yPosition += 10;

  doc.setFontSize(16);
  doc.setTextColor(20, 184, 166);
  doc.text('Mini Course Magic', pageWidth / 2, yPosition, { align: 'center' });
  yPosition += 8;

  doc.setFontSize(14);
  doc.setTextColor(0, 0, 0);
  doc.text(userName, pageWidth / 2, yPosition, { align: 'center' });
  yPosition += 6;

  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(currentDate, pageWidth / 2, yPosition, { align: 'center' });
  yPosition += 15;

  doc.setDrawColor(20, 184, 166);
  doc.setLineWidth(0.5);
  doc.line(margin, yPosition, pageWidth - margin, yPosition);
  yPosition += 15;

  questions.forEach((question, index) => {
    if (yPosition > pageHeight - 60) {
      doc.addPage();
      yPosition = margin;
    }

    doc.setFontSize(10);
    doc.setTextColor(6, 50, 80);
    doc.setFont('helvetica', 'bold');
    doc.text(`QUESTION ${question.id} OF 14`, margin, yPosition);
    yPosition += 7;

    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'bold');
    const titleLines = doc.splitTextToSize(question.title, maxWidth);
    doc.text(titleLines, margin, yPosition);
    yPosition += titleLines.length * 7;

    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.setFont('helvetica', 'italic');
    const descLines = doc.splitTextToSize(question.description, maxWidth);
    doc.text(descLines, margin, yPosition);
    yPosition += descLines.length * 5 + 5;

    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'normal');
    const response = responses[question.id] || '[No response provided]';
    const responseLines = doc.splitTextToSize(response, maxWidth);

    responseLines.forEach((line: string) => {
      if (yPosition > pageHeight - 20) {
        doc.addPage();
        yPosition = margin;
      }
      doc.text(line, margin, yPosition);
      yPosition += 6;
    });

    yPosition += 10;

    if (index < questions.length - 1) {
      doc.setDrawColor(200, 200, 200);
      doc.setLineWidth(0.3);
      doc.line(margin, yPosition, pageWidth - margin, yPosition);
      yPosition += 10;
    }
  });

  if (yPosition > pageHeight - 40) {
    doc.addPage();
    yPosition = margin;
  }

  yPosition += 10;
  doc.setDrawColor(20, 184, 166);
  doc.setLineWidth(0.5);
  doc.line(margin, yPosition, pageWidth - margin, yPosition);
  yPosition += 10;

  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  doc.setFont('helvetica', 'normal');
  const footerText1 = 'This Knowledge Extraction was completed as part of the Mini Course Magic program.';
  const footerText2 = 'Your decades of experience are valuable. This document captures the foundation of your future course.';

  const footer1Lines = doc.splitTextToSize(footerText1, maxWidth);
  const footer2Lines = doc.splitTextToSize(footerText2, maxWidth);

  doc.text(footer1Lines, pageWidth / 2, yPosition, { align: 'center' });
  yPosition += footer1Lines.length * 5;
  doc.text(footer2Lines, pageWidth / 2, yPosition, { align: 'center' });

  const filename = `Knowledge-Extraction-${userName.replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.pdf`;
  const blob = doc.output('blob');
  return { blob, fileName: filename };
}
