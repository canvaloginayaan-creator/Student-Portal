import React, { useRef, useState } from 'react';
import {
  CreditCard,
  User,
  BookOpen,
  Layers,
  Building2,
  Calendar,
  Clock,
  FileDown,
  ImageDown,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { BrandMark } from '../../components/BrandMark';

export function StudentIdCardPage() {
  const { student, currentBatch, showToast } = usePortal();
  const cardRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState<'pdf' | 'img' | null>(null);

  const generatedDate = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const handleDownloadImage = async () => {
    if (!cardRef.current) return;
    setDownloading('img');
    try {
      const { default: html2canvas } = await import('html2canvas');
      const canvas = await html2canvas(cardRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: null,
      });
      const link = document.createElement('a');
      link.download = `BanoQabil_ID_${student?.student_id || 'Student'}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      showToast('Student ID Card image downloaded!');
    } catch {
      showToast('Could not generate image', 'error');
    } finally {
      setDownloading(null);
    }
  };

  const handleDownloadPdf = async () => {
    if (!cardRef.current) return;
    setDownloading('pdf');
    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import('html2canvas'),
        import('jspdf'),
      ]);
      const canvas = await html2canvas(cardRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [canvas.width / 2 + 40, canvas.height / 2 + 40],
      });
      pdf.addImage(imgData, 'PNG', 20, 20, canvas.width / 2, canvas.height / 2);
      pdf.save(`BanoQabil_ID_${student?.student_id || 'Student'}.pdf`);
      showToast('Official Student ID Card PDF downloaded!');
    } catch {
      showToast('Could not generate PDF', 'error');
    } finally {
      setDownloading(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center gap-3.5">
        <div className="badge-obsidian flex h-11 w-11 items-center justify-center rounded-full">
          <CreditCard className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-portal-text">ID Card</h1>
          <p className="text-xs text-portal-muted">Your official student ID card</p>
        </div>
      </div>

      {/* Centered Vertical Official ID Card — Executive OLED Black & Silk Ivory Edition */}
      <div className="flex flex-col items-center">
        <div
          ref={cardRef}
          className="w-full max-w-[360px] overflow-hidden rounded-3xl border border-[#EAE2D3]/25 bg-[#FAF7F0] text-[#141311] shadow-2xl transition-transform duration-300 hover:scale-[1.01]"
        >
          {/* Card Top OLED-Black + Champagne Accent Banner */}
          <div className="flex items-center justify-between border-b border-[#EAE2D3]/20 bg-[#060607] px-6 py-5 text-[#F3EFE6]">
            <BrandMark variant="white" size="lg" />
            <div className="text-right">
              <h2 className="text-lg font-extrabold tracking-tight text-[#F3EFE6]">
                Student ID Card
              </h2>
              <p className="text-xs text-[#B0AAA0]">Bano Qabil</p>
              <span className="mt-1.5 inline-block rounded-full bg-[#EAE2D3] px-3 py-0.5 text-[10px] font-bold text-[#0B0A09]">
                {currentBatch?.batch_name || 'BanoQabil 5.0 Fall Session'}
              </span>
            </div>
          </div>

          {/* Student Photo & ID Row */}
          <div className="flex items-center gap-4 bg-[#F2ECE0] px-6 py-4 border-b border-[#141311]/10">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#141311]/12 bg-[#FAF7F0] text-[#141311]">
              {student?.avatar_url ? (
                <img
                  src={student.avatar_url}
                  alt={student.full_name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <User className="h-7 w-7" />
              )}
            </div>
            <div>
              <h3 className="text-base font-extrabold text-zinc-900">
                {student?.full_name || 'Syed Muhammad Aayan'}
              </h3>
              <span className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-zinc-300 bg-white px-2.5 py-0.5 font-mono text-xs font-bold text-zinc-900">
                <CreditCard className="h-3 w-3" />
                {student?.student_id || '504096'}
              </span>
            </div>
          </div>

          {/* Card Details Grid */}
          <div className="space-y-4 px-6 py-5 text-xs">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  <BookOpen className="h-3 w-3 text-zinc-700" /> Course
                </span>
                <p className="mt-1 font-bold text-zinc-900 leading-snug">
                  {currentBatch?.course_title || 'Frontend Web Development'}
                </p>
              </div>
              <div>
                <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  <Layers className="h-3 w-3 text-zinc-700" /> Batch
                </span>
                <p className="mt-1 font-bold text-zinc-900 leading-snug">
                  {currentBatch?.batch_name || 'BanoQabil 5.0 Fall Session'}
                </p>
              </div>
            </div>

            <div>
              <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                <Building2 className="h-3 w-3 text-zinc-700" /> Campus
              </span>
              <p className="mt-1 font-bold text-zinc-900">
                {currentBatch?.campus || 'Anjuman Complex Campus (Sakhi Hasan)'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  <Calendar className="h-3 w-3 text-zinc-700" /> Class Days
                </span>
                <p className="mt-1 font-bold text-zinc-900">
                  {currentBatch?.class_days || 'Sat-Sun'}
                </p>
              </div>
              <div>
                <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  <Clock className="h-3 w-3 text-zinc-700" /> Class Time
                </span>
                <p className="mt-1 font-bold text-zinc-900">
                  {currentBatch?.class_time || '6:00 PM - 8:00 PM'}
                </p>
              </div>
            </div>

            <div className="border-b border-dashed border-zinc-200 pb-4">
              <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                <Calendar className="h-3 w-3 text-zinc-700" /> Class Start
              </span>
              <p className="mt-1 font-bold text-zinc-900">
                {currentBatch?.class_start_card || '12 September 2026'}
              </p>
            </div>
          </div>

          {/* Card Bottom OLED-Black Banner */}
          <div className="border-t border-[#EAE2D3]/20 bg-[#060607] px-5 py-3.5 text-center text-[10px] text-[#EAE2D3]">
            <p>Generated on {generatedDate}</p>
            <p className="mt-0.5 text-[#B0AAA0]">
              www.banoqabil.pk | banoqabil.khi@alkhidmat.com
            </p>
          </div>
        </div>

        {/* Download Buttons */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            disabled={downloading !== null}
            onClick={handleDownloadPdf}
            className="btn-platinum inline-flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-bold disabled:opacity-60"
          >
            <FileDown className="h-4 w-4" />
            {downloading === 'pdf' ? 'Generating PDF...' : 'Download PDF'}
          </button>

          <button
            type="button"
            disabled={downloading !== null}
            onClick={handleDownloadImage}
            className="inline-flex items-center gap-2 rounded-xl border border-portal-border bg-portal-card px-5 py-3 text-xs font-bold text-portal-text hover:border-portal-borderStrong hover:bg-portal-cardHover disabled:opacity-60"
          >
            <ImageDown className="h-4 w-4 text-portal-muted" />
            {downloading === 'img' ? 'Rendering...' : 'Download Image'}
          </button>
        </div>
      </div>
    </div>
  );
}
