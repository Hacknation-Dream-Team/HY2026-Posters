import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

/**
 * Generates an A4 portrait PDF directly in the browser from the live poster DOM element.
 */
export async function exportPosterToPdf(posterElement: HTMLElement, fileName: string): Promise<void> {
  // Temporarily neutralize any parent CSS scale transform during capture so html2canvas renders crisp 794x1123px
  const prevTransform = posterElement.style.transform;
  posterElement.style.transform = 'none';

  try {
    const canvas = await html2canvas(posterElement, {
      useCORS: true,
      allowTaint: false,
      scale: 2,
      backgroundColor: '#ffffff',
      width: 794,
      height: 1123,
      logging: false,
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.96);
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(fileName);
  } finally {
    posterElement.style.transform = prevTransform;
  }
}
