import React from 'react';
import { jsPDF } from 'jspdf';
import { useSiteMedia } from '../../context/SiteMediaContext';

export interface VideoPaymentReceiptData {
  customerName: string;
  customerPhone: string;
  orderId: string;
  paymentDate: string;
  amount: number;
  videoTitle: string;
  declarationAccepted: boolean;
}

const REFUND_POLICY_URL = 'https://tanshu-online.pages.dev/video-learning-refund-policy';
const SUPPORT_EMAIL = 'tanshuonline@gmail.com';

const imageToDataUrl = async (url: string): Promise<string | null> => {
  try {
    const response = await fetch(url, { credentials: 'same-origin' });
    if (!response.ok) return null;
    const blob = await response.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch { return null; }
};

export const VideoPaymentReceipt: React.FC<{
  receipt: VideoPaymentReceiptData;
  onPlayNow: () => void;
}> = ({ receipt, onPlayNow }) => {
  const { media } = useSiteMedia();
  const logoUrl = media['logo.video.receipt']?.imageUrl || '';

  const downloadPdf = async () => {
    const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const margin = 16;
    const addWrapped = (value: string, x: number, y: number, width: number, lineHeight: number) => {
      const lines = pdf.splitTextToSize(value, width) as string[];
      lines.forEach((line, index) => pdf.text(line, x, y + index * lineHeight));
      return y + lines.length * lineHeight;
    };

    // Light, website-matched brand header: white, Tanshu blue/red and a slim tricolour rule.
    pdf.setFillColor(255, 255, 255);
    pdf.rect(0, 0, pageWidth, 39, 'F');
    pdf.setTextColor(10, 19, 36);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(19);
    pdf.text('TANSHU', margin, 17);
    const tanshuWidth = pdf.getTextWidth('TANSHU');
    pdf.setTextColor(37, 99, 235);
    pdf.text('ONLINE', margin + tanshuWidth + 2, 17);
    pdf.setFontSize(8);
    pdf.setTextColor(71, 85, 105);
    pdf.text('VIDEO LEARNING CENTER  |  PAYMENT RECEIPT', margin, 25);
    // Use a compact 18 × 18 mm logo footprint while preserving the uploaded artwork and proportions.
    // If the configured image is missing or cannot be loaded, show a visible branded fallback
    // in the same footprint instead of leaving an empty white space.
    let logoRendered = false;
    if (logoUrl) {
      const image = await imageToDataUrl(logoUrl);
      if (image) {
        try {
          pdf.addImage(image, 'PNG', 174, 10, 18, 18, undefined, 'FAST');
          logoRendered = true;
        } catch { /* use the fallback mark below */ }
      }
    }
    if (!logoRendered) {
      pdf.setFillColor(239, 246, 255);
      pdf.setDrawColor(191, 219, 254);
      pdf.roundedRect(174, 10, 18, 18, 3, 3, 'FD');
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(19);
      pdf.setTextColor(37, 99, 235);
      pdf.text('T', 183, 23, { align: 'center' });
    }
    pdf.setFillColor(255, 153, 51); pdf.rect(0, 37, pageWidth / 3, 2, 'F');
    pdf.setFillColor(255, 255, 255); pdf.rect(pageWidth / 3, 37, pageWidth / 3, 2, 'F');
    pdf.setFillColor(19, 136, 8); pdf.rect((pageWidth * 2) / 3, 37, pageWidth / 3, 2, 'F');

    let y = 51;
    pdf.setTextColor(10, 19, 36);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(15);
    pdf.text('Payment receipt', margin, y);
    pdf.setTextColor(5, 150, 105);
    pdf.setFontSize(9);
    pdf.text('PAYMENT VERIFIED  •  SUCCESSFUL', margin, y + 8);

    pdf.setDrawColor(226, 232, 240);
    pdf.setFillColor(250, 251, 253);
    pdf.roundedRect(14, 67, 182, 72, 3, 3, 'FD');
    const rows: Array<[string, string]> = [
      ['Customer name', receipt.customerName],
      ['Registered mobile', '+91 ' + receipt.customerPhone],
      ['Cashfree order reference', receipt.orderId],
      ['Payment date', receipt.paymentDate],
      ['Amount paid', 'INR ' + receipt.amount.toFixed(2)],
    ];
    y = 79;
    rows.forEach(([label, value]) => {
      pdf.setFont('helvetica', 'normal'); pdf.setFontSize(8); pdf.setTextColor(100, 116, 139);
      pdf.text(label, 20, y);
      pdf.setFont('helvetica', 'bold'); pdf.setFontSize(8); pdf.setTextColor(15, 23, 42);
      const lines = pdf.splitTextToSize(value || 'Not provided', 108) as string[];
      pdf.text(lines, 83, y);
      y += Math.max(10, lines.length * 4);
    });

    pdf.setFont('helvetica', 'bold'); pdf.setFontSize(10); pdf.setTextColor(10, 19, 36);
    pdf.text('Purchased course / video', margin, 153);
    pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9); pdf.setTextColor(51, 65, 85);
    y = addWrapped(receipt.videoTitle, margin, 161, 178, 4.5) + 4;

    pdf.setDrawColor(226, 232, 240);
    pdf.line(margin, y, pageWidth - margin, y);
    y += 10;
    pdf.setFont('helvetica', 'bold'); pdf.setFontSize(9); pdf.setTextColor(10, 19, 36);
    pdf.text('Customer declaration', margin, y);
    y += 7;
    pdf.setFont('helvetica', 'normal'); pdf.setFontSize(8); pdf.setTextColor(71, 85, 105);
    y = addWrapped('The customer confirms that this purchase is for educational, informational and learning purposes and that the applicable Video Learning Center terms were presented at checkout.', margin, y, 178, 4) + 7;

    // Refund summary is intentionally prominent and links to the complete policy.
    pdf.setFillColor(255, 247, 237);
    pdf.setDrawColor(253, 186, 116);
    pdf.roundedRect(14, y - 2, 182, 48, 3, 3, 'FD');
    pdf.setFont('helvetica', 'bold'); pdf.setFontSize(9); pdf.setTextColor(154, 52, 18);
    pdf.text('IMPORTANT: VIDEO PURCHASE & REFUND POLICY', 20, y + 7);
    pdf.setFont('helvetica', 'normal'); pdf.setFontSize(7.5); pdf.setTextColor(71, 45, 35);
    let refundY = addWrapped('After successful payment verification, the digital video purchase is final and is non-refundable, including where the video is partly watched or not watched, subject to consumer rights that cannot lawfully be excluded.', 20, y + 14, 170, 3.7);
    refundY += 3;
    addWrapped('If money was debited but payment is not confirmed or course access is missing, contact support with your order reference so payment status and access can be checked. This is not a refund promise for a successfully delivered purchase.', 20, refundY, 170, 3.7);
    pdf.setFont('helvetica', 'bold'); pdf.setFontSize(7); pdf.setTextColor(37, 99, 235);
    pdf.text('Full policy: tanshu-online.pages.dev/video-learning-refund-policy', 16, 269);
    pdf.setFont('helvetica', 'normal'); pdf.setTextColor(100, 116, 139);
    pdf.text('Support: ' + SUPPORT_EMAIL + '  |  Keep your Cashfree order reference for assistance.', 16, 278);
    pdf.save('Tanshu-Online-Video-Payment-Receipt-' + receipt.orderId + '.pdf');
  };

  return <div className="space-y-4">
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-xl">
      <div className="border-b border-slate-200 bg-white px-4 pb-4 pt-4 sm:px-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-base font-black tracking-wide text-[#0A1324]">TANSHU <span className="text-blue-600">ONLINE</span></p>
            <p className="mt-1 text-[9px] font-extrabold tracking-[0.13em] text-slate-500">VIDEO LEARNING CENTER · PAYMENT RECEIPT</p>
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-0.5">
            {logoUrl ? <img src={logoUrl} alt="Tanshu Online receipt logo" className="h-full w-full rounded-lg object-contain"/> : <span className="text-2xl font-black text-blue-600">T</span>}
          </div>
        </div>
        <div className="mt-4 flex h-1 overflow-hidden rounded-full"><span className="w-1/3 bg-[#FF9933]"/><span className="w-1/3 bg-slate-100"/><span className="w-1/3 bg-[#138808]"/></div>
      </div>
      <div className="space-y-4 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <div><h4 className="text-sm font-extrabold text-slate-900">Payment receipt</h4><p className="mt-0.5 text-[10px] text-slate-500">Your digital course purchase record</p></div>
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[10px] font-extrabold text-emerald-700">✓ SUCCESSFUL</span>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3">
          <p className="text-[9px] font-extrabold uppercase tracking-wider text-slate-500">Purchased course / video</p>
          <p className="mt-1 text-xs font-bold leading-relaxed text-slate-900">{receipt.videoTitle}</p>
        </div>
        <dl className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-x-3 gap-y-2.5 rounded-xl border border-slate-200 bg-white p-3 text-[11px]">
          <dt className="text-slate-500">Customer name</dt><dd className="break-words font-semibold text-slate-900">{receipt.customerName}</dd>
          <dt className="text-slate-500">Registered mobile</dt><dd className="font-semibold text-slate-900">+91 {receipt.customerPhone}</dd>
          <dt className="text-slate-500">Cashfree order ID</dt><dd className="break-all font-mono text-[10px] font-semibold text-slate-900">{receipt.orderId}</dd>
          <dt className="text-slate-500">Payment date</dt><dd className="font-semibold text-slate-900">{receipt.paymentDate}</dd>
          <dt className="text-slate-500">Amount paid</dt><dd className="text-sm font-extrabold text-[#C62828]">₹{receipt.amount.toFixed(2)}</dd>
        </dl>
        <div className="rounded-xl border border-slate-200 bg-blue-50/50 p-3">
          <p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-800">Customer declaration</p>
          <p className="mt-1 text-[10px] leading-relaxed text-slate-600">You confirmed that this purchase is for educational, informational and learning purposes and accepted the applicable Video Learning Center terms at checkout.</p>
        </div>
        <div className="rounded-xl border border-orange-200 bg-orange-50 p-3">
          <p className="text-[10px] font-extrabold uppercase tracking-wide text-orange-900">Important: Refund policy</p>
          <p className="mt-1 text-[10px] leading-relaxed text-slate-700">After successful payment verification, the digital video purchase is final and non-refundable, including if the video is partly watched or not watched, subject to consumer rights that cannot lawfully be excluded.</p>
          <p className="mt-2 text-[10px] leading-relaxed text-slate-700">If money is debited but payment is not confirmed or course access is missing, contact <a className="font-bold text-blue-700 underline" href={'mailto:' + SUPPORT_EMAIL}>{SUPPORT_EMAIL}</a> with your order reference so payment status and access can be checked. This is not a refund promise for a successfully delivered purchase.</p>
          <a href="/video-learning-refund-policy" target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex text-[10px] font-extrabold text-[#C62828] underline underline-offset-2">Read complete Video Learning Refund Policy ↗</a>
        </div>
        <p className="text-center text-[9px] leading-relaxed text-slate-500">Keep this receipt and your Cashfree order reference for future support.</p>
      </div>
    </div>
    <button type="button" onClick={downloadPdf} className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-xs font-extrabold text-slate-800 shadow-sm hover:bg-slate-50">Download Receipt PDF</button>
    <button type="button" onClick={onPlayNow} className="w-full rounded-xl bg-[#C62828] px-4 py-3 text-xs font-extrabold text-white shadow-md transition-colors hover:bg-[#A61F2A]">Play Now</button>
  </div>;
};
