// Ekspor lembar jadwal ke PNG / PDF. Modul ini (dan library-nya) hanya dimuat saat tombol ditekan.
import { toJpeg, toPng } from 'html-to-image';

function download(dataUrl: string, filename: string) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

async function render(node: HTMLElement): Promise<string> {
  return toPng(node, { pixelRatio: 2, backgroundColor: '#ffffff', cacheBust: true });
}

export async function exportPng(node: HTMLElement, filename: string): Promise<void> {
  download(await render(node), `${filename}.png`);
}

export async function exportPdf(node: HTMLElement, filename: string): Promise<void> {
  // JPEG: PNG di jsPDF disimpan tanpa kompresi (bisa > 8 MB); JPEG cukup ratusan KB.
  const [jpg, { jsPDF }] = await Promise.all([
    toJpeg(node, { pixelRatio: 2, backgroundColor: '#ffffff', quality: 0.92, cacheBust: true }),
    import('jspdf'),
  ]);
  const img = new Image();
  img.src = jpg;
  await img.decode();

  const landscape = img.width > img.height;
  const pdf = new jsPDF({ orientation: landscape ? 'landscape' : 'portrait', unit: 'mm', format: 'a4' });
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const margin = 8;
  const scale = Math.min((pageW - margin * 2) / img.width, (pageH - margin * 2) / img.height);
  const w = img.width * scale;
  const h = img.height * scale;
  pdf.addImage(jpg, 'JPEG', (pageW - w) / 2, margin, w, h);
  pdf.save(`${filename}.pdf`);
}
