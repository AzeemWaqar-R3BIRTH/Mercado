import { useEffect, useState } from 'react';
import { CLIENT } from '../data/proposalData';

interface PreloaderProps {
  skip: boolean;
  onDone: () => void;
}

export function Preloader({ skip, onDone }: PreloaderProps) {
  const [progress, setProgress] = useState(skip ? 100 : 12);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (skip) {
      onDone();
      return;
    }

    const t1 = window.setTimeout(() => setProgress(62), 140);
    const t2 = window.setTimeout(() => setProgress(100), 420);
    const t3 = window.setTimeout(() => setFading(true), 640);
    const t4 = window.setTimeout(() => onDone(), 920);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
    };
  }, [skip, onDone]);

  if (skip) return null;

  return (
    <div
      data-testid="preloader"
      aria-label="Loading Rex Media proposal for Mercado Coffee Bar"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#093B32] px-6 text-center transition-opacity duration-300 ${
        fading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <img
        src="./assets/brand/rex-media-logo-light.png"
        alt="Rex Media"
        className="h-12 w-auto object-contain sm:h-14"
      />

      <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.22em] text-[#E5C6A0]">
        {CLIENT.name} · Commercial Growth Proposal
      </p>

      <div className="mt-6 h-[2px] w-56 overflow-hidden rounded-full bg-[#FAF8F4]/15">
        <div
          className="h-full bg-[#FFCA28] transition-all duration-300 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
