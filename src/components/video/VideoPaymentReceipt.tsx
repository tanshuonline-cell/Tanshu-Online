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

const imageToDataUrl = async (url: string): Promise<string | null> => {
  try {
    const response = await fetch(url, { credentials: 'same-origin' });
    if (!response.ok) return null;
    const blob = await response.blob();
    const source = await new Promise<HTMLImageElement>((resolve, reject) => {
      const objectUrl = URL.createObjectURL(blob);
      const image = new Image();
      image.onload = () => { URL.revokeObjectURL(objectUrl); resolve(image); };
      image.onerror = () => { URL.revokeObjectURL(objectUrl); reject(new Error('Logo image could not load')); };
      image.src = objectUrl;
    });
    // Center-crop the uploaded square artwork so built-in white canvas margins
    // do not become a tiny logo inside the receipt's brand mark.
    const side = Math.min(source.naturalWidth, source.naturalHeight) * 0.68;
    const cropX = (source.naturalWidth - side) / 2;
    const cropY = (source.naturalHeight - side) / 2;
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const context = canvas.getContext('2d');
    if (!context) return null;
    context.drawImage(source, cropX, cropY, side, side, 0, 0, 512, 512);
    return canvas.toDataURL('image/png');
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
    pdf.setFillColor(10, 19, 36);
    pdf.rect(0, 0, pageWidth, 43, 'F');
    pdf.setFillColor(245, 158, 11);
    pdf.rect(0, 42, pageWidth, 2, 'F');
    if (logoUrl) {
      const image = await imageToDataUrl(logoUrl);
      if (image) {
        try { pdf.addImage(image, 'PNG', 166, 8, 26, 26, undefined, 'FAST'); } catch { /* text brand remains available */ }
      }
    } else {
      pdf.setTextColor(255, 255, 255);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(23);
      pdf.text('T', 177, 27);
    }
    pdf.setTextColor(255, 255, 255);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(18);
    pdf.text('TANSHU ONLINE', 16, 19);
    pdf.setFontSize(8);
    pdf.setTextColor(253, 191, 36);
    pdf.text('VIDEO LEARNING CENTER  |  PAYMENT RECEIPT', 16, 28);
    pdf.setTextColor(15, 23, 42);
    pdf.setFontSize(14);
    pdf.text('Payment receipt', 16, 58);
    pdf.setTextColor(5, 150, 105);
    pdf.setFontSize(10);
    pdf.text('PAYMENT STATUS: SUCCESSFUL', 16, 68);
    pdf.setDrawColor(226, 232, 240);
    pdf.roundedRect(14, 76, 182, 77, 3, 3, 'S');
    const rows: Array<[string, string]> = [
      ['Customer name', receipt.customerName],
      ['Registered mobile', '+91 ' + receipt.customerPhone],
      ['Cashfree order reference', receipt.orderId],
      ['Payment date', receipt.paymentDate],
      ['Amount paid', 'INR ' + receipt.amount.toFixed(2)],
    ];
    let y = 89;
    rows.forEach(([label, value]) => {
      pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9); pdf.setTextColor(100, 116, 139); pdf.text(label, 20, y);
      pdf.setFont('helvetica', 'bold'); pdf.setTextColor(15, 23, 42);
      const wrapped = pdf.splitTextToSize(value || 'Not provided', 112);
      pdf.text(wrapped, 82, y);
      y += Math.max(10, wrapped.length * 4.5);
    });
    pdf.setFont('helvetica', 'bold'); pdf.setFontSize(10); pdf.setTextColor(15, 23, 42);
    pdf.text('Purchased course / video', 16, 168);
    pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9);
    pdf.splitTextToSize(receipt.videoTitle, 175).forEach((line: string, index: number) => pdf.text(line, 16, 176 + index * 5));
    pdf.setDrawColor(226, 232, 240);
    pdf.line(16, 196, 194, 196);
    pdf.setFont('helvetica', 'bold'); pdf.setFontSize(9); pdf.setTextColor(15, 23, 42);
    pdf.text('Customer declaration', 16, 207);
    pdf.setFont('helvetica', 'normal'); pdf.setFontSize(8); pdf.setTextColor(71, 85, 105);
    const declaration = 'The customer confirmed that this purchase is for educational, informational and learning purposes, and accepted the applicable terms and conditions presented at checkout.';
    pdf.splitTextToSize(declaration, 176).forEach((line: string, index: number) => pdf.text(line, 16, 215 + index * 4.5));
    pdf.setFontSize(7); pdf.setTextColor(100, 116, 139);
    pdf.text('This receipt records the payment details shown above. Keep the Cashfree order reference for support.', 16, 278);
    pdf.save('Tanshu-Online-Video-Payment-Receipt-' + receipt.orderId + '.pdf');
  };

  return <div className="space-y-4">
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white text-left shadow-lg">
      <div className="flex items-center justify-between gap-3 border-b-[3px] border-amber-500 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 px-4 py-5 text-white">
        <div><p className="text-sm font-black tracking-wide">TANSHU ONLINE</p><p className="mt-1 text-[9px] font-bold tracking-widest text-amber-300">VIDEO LEARNING CENTER · PAYMENT RECEIPT</p></div>
        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-amber-400 bg-slate-950 shadow-[0_0_0_3px_rgba(255,255,255,0.08)]">{logoUrl ? <img src={logoUrl} alt="Tanshu Online receipt logo" className="h-full w-full scale-[1.55] object-cover"/> : <div className="flex h-full w-full items-center justify-center text-2xl font-black text-amber-300">T</div>}</div>
      </div>
      <div className="space-y-3 p-4">
        <div className="flex items-center justify-between"><h4 className="text-sm font-extrabold text-slate-900">Payment receipt</h4><span className="rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-extrabold text-emerald-700">✓ SUCCESSFUL</span></div>
        <p className="text-xs font-bold leading-relaxed text-slate-900">{receipt.videoTitle}</p>
        <dl className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-x-3 gap-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-[11px]">
          <dt className="text-slate-500">Customer name</dt><dd className="break-words font-semibold text-slate-900">{receipt.customerName}</dd>
          <dt className="text-slate-500">Registered mobile</dt><dd className="font-semibold text-slate-900">+91 {receipt.customerPhone}</dd>
          <dt className="text-slate-500">Cashfree order ID</dt><dd className="break-all font-mono font-semibold text-slate-900">{receipt.orderId}</dd>
          <dt className="text-slate-500">Payment date</dt><dd className="font-semibold text-slate-900">{receipt.paymentDate}</dd>
          <dt className="text-slate-500">Amount paid</dt><dd className="font-extrabold text-slate-900">₹{receipt.amount.toFixed(2)}</dd>
        </dl>
        <div className="rounded-lg border border-slate-200 p-3"><p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-700">Customer declaration</p><p className="mt-1 text-[10px] leading-relaxed text-slate-600">Customer confirmed that the purchase is for educational, informational and learning purposes and accepted the applicable terms and conditions presented at checkout.</p></div>
      </div>
    </div>
    <button type="button" onClick={downloadPdf} className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-xs font-extrabold text-slate-800 hover:bg-slate-50">Download Receipt PDF</button>
    <button type="button" onClick={onPlayNow} className="w-full rounded-xl bg-emerald-600 px-4 py-3 text-xs font-extrabold text-white shadow-md hover:bg-emerald-700">Play Now</button>
  </div>;
};
