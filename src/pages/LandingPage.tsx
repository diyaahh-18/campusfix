import React from 'react';
import { Link } from 'react-router-dom';
import { BrutalCardDeck } from '../components/brutal/BrutalCardDeck';
import { BrutalHeader } from '../components/brutal/BrutalHeader';
import { BrutalSplitStage } from '../components/brutal/BrutalSplitStage';

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#111111]">
      <BrutalHeader />
      <main id="main-content" tabIndex={-1}>
        <BrutalSplitStage />
        <BrutalCardDeck />
      </main>
      <footer className="border-t-2 border-[#111111] bg-[#FFDE59] px-4 py-5 text-center text-xs font-extrabold uppercase tracking-wider text-[#111111]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-4">
          <span>CAMPUSFIX · INTELLIGENT CAMPUS OPERATIONS &amp; ISSUE RESOLUTION PLATFORM</span>
          <Link to="/about" className="underline">
            About Us
          </Link>
          <Link to="/legal/privacy" className="underline">
            Privacy Policy
          </Link>
          <Link to="/legal/terms" className="underline">
            Terms of Service
          </Link>
        </div>
      </footer>
    </div>
  );
};
