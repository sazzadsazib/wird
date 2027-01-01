import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { PwaUpdatePrompt } from './components/PwaUpdatePrompt';
import { usePrayerNotifications } from './hooks/usePrayerNotifications';
import { I18nProvider } from './i18n/I18nProvider';
import { AdhkarPage } from './pages/AdhkarPage';
import { CalendarPage } from './pages/CalendarPage';
import { DuaPage } from './pages/DuaPage';
import { ExplorePage } from './pages/ExplorePage';
import { HadithPage } from './pages/HadithPage';
import { HomePage } from './pages/HomePage';
import { JournalPage } from './pages/JournalPage';
import { LibraryPage } from './pages/LibraryPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { PrayerSchedulePage } from './pages/PrayerSchedulePage';
import { QiblaPage } from './pages/QiblaPage';
import { QuranPage } from './pages/QuranPage';
import { QuranWordsPage } from './pages/QuranWordsPage';
import { SettingsPage } from './pages/SettingsPage';
import { SourcesPage } from './pages/SourcesPage';
import { StoriesPage } from './pages/StoriesPage';
import { SurahReaderPage } from './pages/SurahReaderPage';
import { TasbihPage } from './pages/TasbihPage';
import { TrackerPage } from './pages/TrackerPage';
import { PreferencesProvider, usePreferences } from './storage/PreferencesProvider';
import { QuranPlayerProvider } from './storage/QuranPlayerProvider';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname, hash]);
  return null;
}

function AppRoutes() {
  const { preferences } = usePreferences();
  usePrayerNotifications();

  return (
    <Routes>
      <Route path="/onboarding" element={<OnboardingPage />} />
      <Route
        element={
          preferences.onboardingCompleted ? <AppShell /> : <Navigate to="/onboarding" replace />
        }
      >
        <Route path="/" element={<HomePage />} />
        <Route path="/quran" element={<QuranPage />} />
        <Route path="/quran-words" element={<QuranWordsPage />} />
        <Route path="/quran/:surahNumber" element={<SurahReaderPage />} />
        <Route path="/explore" element={<ExplorePage />} />
        <Route path="/duas" element={<DuaPage />} />
        <Route path="/hadith" element={<HadithPage />} />
        <Route path="/stories" element={<StoriesPage />} />
        <Route path="/tracker" element={<TrackerPage />} />
        <Route path="/adhkar" element={<AdhkarPage />} />
        <Route path="/journal" element={<JournalPage />} />
        <Route path="/calendar" element={<CalendarPage />} />
        <Route path="/tasbih" element={<TasbihPage />} />
        <Route path="/library" element={<LibraryPage />} />
        <Route path="/prayer-times" element={<PrayerSchedulePage />} />
        <Route path="/qibla" element={<QiblaPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/sources" element={<SourcesPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export function App() {
  return (
    <PreferencesProvider>
      <I18nProvider>
        <QuranPlayerProvider>
          <BrowserRouter>
            <ScrollToTop />
            <AppRoutes />
            <PwaUpdatePrompt />
          </BrowserRouter>
        </QuranPlayerProvider>
      </I18nProvider>
    </PreferencesProvider>
  );
}

export default App;
