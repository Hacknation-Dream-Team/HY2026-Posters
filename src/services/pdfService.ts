import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

/**
 * Applies grayscale + contrast(1.15) to the map slot rectangle on the exported canvas
 * because html2canvas 1.4.x ignores CSS `filter` properties.
 */
function applyGrayscaleToMapRegion(
  canvas: HTMLCanvasElement,
  posterElement: HTMLElement,
  scale: number
): void {
  const graySlot = posterElement.querySelector('[data-map-grayscale="true"]');
  if (!graySlot) return;

  const posterRect = posterElement.getBoundingClientRect();
  const slotRect = graySlot.getBoundingClientRect();
  if (posterRect.width === 0 || slotRect.width === 0 || slotRect.height === 0) return;

  const x = Math.max(0, Math.floor((slotRect.left - posterRect.left) * scale));
  const y = Math.max(0, Math.floor((slotRect.top - posterRect.top) * scale));
  const w = Math.min(canvas.width - x, Math.ceil(slotRect.width * scale));
  const h = Math.min(canvas.height - y, Math.ceil(slotRect.height * scale));
  if (w <= 0 || h <= 0) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const imgData = ctx.getImageData(x, y, w, h);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const lum = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
    const contrasted = Math.min(255, Math.max(0, (lum - 128) * 1.15 + 128));
    d[i] = contrasted;
    d[i + 1] = contrasted;
    d[i + 2] = contrasted;
  }
  ctx.putImageData(imgData, x, y);
}

/**
 * Generates an A4 portrait PDF directly in the browser from the live poster DOM element.
 */
export async function exportPosterToPdf(posterElement: HTMLElement, fileName: string): Promise<void> {
  // Temporarily neutralize any parent CSS scale transform during capture so html2canvas renders crisp 794x1123px
  const prevTransform = posterElement.style.transform;
  posterElement.style.transform = 'none';
  const renderScale = 2;

  try {
    const canvas = await html2canvas(posterElement, {
      useCORS: true,
      allowTaint: false,
      scale: renderScale,
      backgroundColor: '#ffffff',
      width: 794,
      height: 1123,
      logging: false,
    });

    applyGrayscaleToMapRegion(canvas, posterElement, renderScale);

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
