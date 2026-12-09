/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Suspense, lazy, useState } from 'react';
import { AboutGovernanceSection } from './components/AboutGovernanceSection';
import { AdmissionsSection } from './components/AdmissionsSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FacilitiesClinicalSection } from './components/FacilitiesClinicalSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { ProgrammesSection } from './components/ProgrammesSection';
import { AuthProvider } from './context/AuthContext';
import { ProgrammeName } from './lib/validation';

const StudentPortal = lazy(() =>
  import('./components/StudentPortal').then((m) => ({ default: m.StudentPortal }))
);

export default function App() {
  const [activeView, setActiveView] = useState<'website' | 'portal'>('website');
  const [selectedProgramme, setSelectedProgramme] = useState<ProgrammeName | null>(null);

  const handleOpenPortal = () => {
    setActiveView('portal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProgrammeForAdmission = (programme: ProgrammeName) => {
    setSelectedProgramme(programme);
    setActiveView('website');
    setTimeout(() => {
      document.querySelector('#admissions')?.scrollIntoView({ behavior: 'smooth' });
    }, 40);
  };

  return (
    <ErrorBoundary>
      <AuthProvider>
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 overflow-x-hidden">
          <Navbar activeView={activeView} onNavigateView={setActiveView} />

          {activeView === 'portal' ? (
            <main className="flex-1">
              <Suspense
                fallback={
                  <div className="min-h-[75vh] flex items-center justify-center p-6 bg-slate-50">
                    <p className="text-sm text-slate-600">Loading Student Portal...</p>
                  </div>
                }
              >
                <StudentPortal onBackToWebsite={() => setActiveView('website')} />
              </Suspense>
            </main>
          ) : (
            <main className="flex-1">
              <HeroSection onOpenPortal={handleOpenPortal} />
              <AboutGovernanceSection />
              <ProgrammesSection
                onSelectProgrammeForAdmission={handleSelectProgrammeForAdmission}
              />
              <FacilitiesClinicalSection />
              <AdmissionsSection
                preselectedProgramme={selectedProgramme}
                onOpenPortal={handleOpenPortal}
              />
            </main>
          )}

          <Footer onOpenPortal={handleOpenPortal} />
        </div>
      </AuthProvider>
    </ErrorBoundary>
  );
}
