import React, { useMemo } from 'react';
import type { BarcodeFormat } from '../types/card';
import { is2DFormat, renderBarcodeToSvg } from '../utils/barcode';

interface BarcodeDisplayProps {
  value: string;
  format: BarcodeFormat;
  zoomed?: boolean;
  landscape?: boolean;
}

export const BarcodeDisplay: React.FC<BarcodeDisplayProps> = ({
  value,
  format,
  zoomed = false,
  landscape = false
}) => {
  const { svgHtml, error } = useMemo(() => {
    try {
      const svg = renderBarcodeToSvg(value, format);
      return { svgHtml: svg, error: null };
    } catch (err) {
      return {
        svgHtml: '',
        error:
          err instanceof Error
            ? err.message
            : 'Nije moguće prikazati kod za uneti broj i format.'
      };
    }
  }, [value, format]);

  const is2D = is2DFormat(format);

  if (error) {
    return (
      <div className="w-full rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-4 text-center">
        <p className="text-sm font-medium text-amber-900 dark:text-amber-200">
          Kod nije mogao biti generisan za format {format}.
        </p>
        <p className="mt-1 text-xs text-amber-700 dark:text-amber-300">
          Proverite broj kartice ili promenite format u Code 128 u izmeni kartice.
        </p>
      </div>
    );
  }

  return (
    <div
      className={`w-full rounded-3xl bg-white shadow-sm border border-slate-200/80 flex flex-col items-center justify-center transition-all ${
        zoomed ? 'p-6 sm:p-8' : 'p-5 sm:p-6'
      }`}
    >
      {/* Generous white quiet zone around the code for reliable POS scanning */}
      <div
        className={`flex items-center justify-center bg-white overflow-hidden ${
          landscape
            ? 'w-full max-w-md py-4'
            : is2D
              ? zoomed
                ? 'w-60 h-60 sm:w-72 sm:h-72'
                : 'w-44 h-44 sm:w-52 sm:h-52'
              : zoomed
                ? 'w-full max-w-lg min-h-36'
                : 'w-full max-w-sm min-h-24'
        }`}
        dangerouslySetInnerHTML={{ __html: svgHtml }}
      />
      <p className="mt-3 font-mono text-base sm:text-lg font-semibold tracking-widest text-slate-900 select-all break-all text-center">
        {value}
      </p>
      <span className="mt-1 text-[11px] font-medium uppercase tracking-wider text-slate-400">
        {format}
      </span>
    </div>
  );
};
