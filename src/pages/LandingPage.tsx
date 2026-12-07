import React from 'react';
import { BrutalCardDeck } from '../components/brutal/BrutalCardDeck';
import { BrutalHeader } from '../components/brutal/BrutalHeader';
import { BrutalSplitStage } from '../components/brutal/BrutalSplitStage';

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#111111]">
      <BrutalHeader />
      <main>
        <BrutalSplitStage />
        <BrutalCardDeck />
      </main>
      <footer className="border-t-2 border-[#111111] bg-[#FFDE59] px-4 py-5 text-center text-xs font-extrabold uppercase tracking-wider text-[#111111]">
        CAMPUSFIX · INTELLIGENT CAMPUS ISSUE REPORTING &amp; RESOLUTION · HACK2SKILL (H2S)
      </footer>
    </div>
  );
};
