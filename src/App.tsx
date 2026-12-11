import { useEffect, useState } from 'react';
import { ContentPageBackdrop } from './components/ContentPageBackdrop';
import { Navbar } from './components/Navbar';
import { ExercisesPage } from './components/pages/ExercisesPage';
import { GuidePage } from './components/pages/GuidePage';
import { HomePage } from './components/pages/HomePage';
import { MaterialPage } from './components/pages/MaterialPage';
import { ObjectivesPage } from './components/pages/ObjectivesPage';
import { ProfilePage } from './components/pages/ProfilePage';
import { ReflectionPage } from './components/pages/ReflectionPage';
import { StemPage } from './components/pages/StemPage';
import { VakTestPage } from './components/pages/VakTestPage';
import { PageId, StudentIdentity, VakResult } from './types';
import { loadStudentIdentity } from './utils/studentStorage';

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageId>('beranda');
  const [vakAnswers, setVakAnswers] = useState<Record<number, 'A' | 'B' | 'C'>>({});
  const [vakResult, setVakResult] = useState<VakResult | null>(null);
  const [studentIdentity, setStudentIdentity] = useState<StudentIdentity>(() =>
    loadStudentIdentity()
  );
  const [vakSubmitted, setVakSubmitted] = useState<boolean>(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [currentPage]);

  const handleNavigate = (page: PageId) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleSaveVak = (answers: Record<number, 'A' | 'B' | 'C'>, result: VakResult) => {
    setVakAnswers(answers);
    setVakResult(result);
  };

  const handleResetVak = () => {
    setVakAnswers({});
    setVakResult(null);
    setVakSubmitted(false);
  };

  const isHome = currentPage === 'beranda';

  return (
    <div
      className={`relative flex min-h-screen flex-col overflow-x-clip text-[#0F172A] ${
        isHome
          ? 'bg-gradient-to-br from-[#E6F0FF] via-[#F7FAFC] to-[#FEF8E8]'
          : 'bg-gradient-to-br from-[#EFF5FF] via-[#FAFBFD] to-[#FEF9EC]'
      }`}
    >
      {!isHome && <ContentPageBackdrop />}
      <Navbar currentPage={currentPage} onNavigate={handleNavigate} />

      <main className="relative z-10 mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-6xl flex-1 flex-col justify-center px-3.5 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
        {currentPage === 'beranda' && <HomePage onNavigate={handleNavigate} />}
        {currentPage === 'petunjuk' && <GuidePage onNavigate={handleNavigate} />}
        {currentPage === 'tujuan' && <ObjectivesPage onNavigate={handleNavigate} />}
        {currentPage === 'tes' && (
          <VakTestPage
            answers={vakAnswers}
            vakResult={vakResult}
            identity={studentIdentity}
            isSubmitted={vakSubmitted}
            onSaveIdentity={setStudentIdentity}
            onMarkSubmitted={() => setVakSubmitted(true)}
            onSaveAnswers={handleSaveVak}
            onResetTest={handleResetVak}
            onNavigate={handleNavigate}
          />
        )}
        {currentPage === 'materi' && (
          <MaterialPage vakResult={vakResult} onNavigate={handleNavigate} />
        )}
        {currentPage === 'latihan' && (
          <ExercisesPage vakResult={vakResult} onNavigate={handleNavigate} />
        )}
        {currentPage === 'stem' && (
          <StemPage vakResult={vakResult} onNavigate={handleNavigate} />
        )}
        {currentPage === 'refleksi' && (
          <ReflectionPage
            vakResult={vakResult}
            identity={studentIdentity}
            onSaveIdentity={setStudentIdentity}
            onNavigate={handleNavigate}
          />
        )}
        {currentPage === 'profil' && <ProfilePage />}
      </main>

      <footer className="relative z-10 border-t border-slate-200 bg-white py-4">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-center text-[15px] text-[#475569] sm:flex-row sm:px-6 sm:text-left lg:px-8 min-[1100px]:text-[14px]">
          <p className="font-semibold text-[#0F172A]">
            Magic Math, media pembelajaran operasi hitung matriks kelas XI SMA
          </p>
          <p>Pendidikan Matematika, Universitas Muhammadiyah Semarang</p>
        </div>
      </footer>
    </div>
  );
}
