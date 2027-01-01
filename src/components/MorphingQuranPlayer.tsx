import { Link } from 'react-router-dom';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  RotateCw,
  SkipBack,
  SkipForward,
  Volume2,
  X,
} from 'lucide-react';
import { RECITERS } from '../domain/quranMeta';
import type { ReciterId } from '../domain/types';
import { useQuranPlayer } from '../storage/QuranPlayerProvider';

function formatClock(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00';
  const total = Math.floor(sec);
  const mins = Math.floor(total / 60);
  const rem = total % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

export function MorphingQuranPlayer() {
  const {
    surahs,
    currentSurah,
    currentSurahMeta,
    activeTrackTitle,
    activeTrackSubtitle,
    reciterId,
    playing,
    loading,
    error,
    loop,
    currentTime,
    duration,
    expanded,
    visible,
    setExpanded,
    setVisible,
    playSurah,
    togglePlay,
    prevSurah,
    nextSurah,
    seek,
    skipBy,
    toggleLoop,
    setReciter,
  } = useQuranPlayer();

  if (!visible) {
    return (
      <button
        type="button"
        className="morph-dock-restore"
        onClick={() => setVisible(true)}
        aria-label="Show Quran audio player"
      >
        <Volume2 size={16} aria-hidden="true" />
        <span>Quran Player</span>
      </button>
    );
  }

  const label =
    activeTrackTitle ??
    (currentSurahMeta
      ? `${currentSurahMeta.number}. ${currentSurahMeta.englishName}`
      : `Surah ${currentSurah}`);
  const arabicName = currentSurahMeta?.name ?? '';
  const activeReciter = RECITERS.find((r) => r.id === reciterId) ?? RECITERS[0];
  const subLabel = loading
    ? 'Loading audio…'
    : activeTrackSubtitle ?? activeReciter.name;

  return (
    <aside
      className={`morph-dock${expanded ? ' morph-dock--expanded' : ''}`}
      aria-label="Quran audio player dock"
    >
      {/* Collapsed Compact Morphing Pill */}
      <div className="morph-dock__bar">
        <button
          type="button"
          className="morph-dock__info"
          onClick={() => setExpanded(!expanded)}
          aria-expanded={expanded}
          aria-label={expanded ? 'Collapse Quran player' : 'Expand Quran player'}
        >
          <span className={`morph-dock__orb${playing ? ' is-playing' : ''}`} aria-hidden="true">
            {playing ? (
              <span className="morph-eq">
                <i />
                <i />
                <i />
              </span>
            ) : (
              <BookOpen size={15} />
            )}
          </span>
          <span className="morph-dock__meta">
            <strong>{label}</strong>
            <span>{subLabel}</span>
          </span>
        </button>

        <div className="morph-dock__actions">
          <button
            type="button"
            className="morph-icon-btn"
            onClick={prevSurah}
            aria-label="Previous Surah"
          >
            <SkipBack size={16} aria-hidden="true" />
          </button>

          <button
            type="button"
            className="morph-play-btn"
            onClick={togglePlay}
            aria-label={playing ? 'Pause Surah recitation' : 'Play Surah recitation'}
          >
            {playing ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
          </button>

          <button
            type="button"
            className="morph-icon-btn"
            onClick={nextSurah}
            aria-label="Next Surah"
          >
            <SkipForward size={16} aria-hidden="true" />
          </button>

          <button
            type="button"
            className="morph-icon-btn"
            onClick={() => setExpanded(!expanded)}
            aria-label={expanded ? 'Collapse player' : 'Expand player'}
          >
            {expanded ? <ChevronDown size={17} aria-hidden="true" /> : <ChevronUp size={17} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Expanded Full Surah Player Body */}
      {expanded && (
        <div className="morph-dock__body stack-sm">
          <div className="row-between" style={{ gap: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', minWidth: 0 }}>
              {arabicName && (
                <span className="arabic-inline" style={{ fontSize: '1.35rem', color: '#f2dda2' }}>
                  {arabicName}
                </span>
              )}
              <Link
                to={`/quran/${currentSurah}`}
                onClick={() => setExpanded(false)}
                className="surah-meta-chip"
                style={{ textDecoration: 'none' }}
              >
                Open Surah →
              </Link>
            </div>
            <button
              type="button"
              className="morph-icon-btn"
              onClick={() => {
                setExpanded(false);
                setVisible(false);
              }}
              aria-label="Hide player"
              title="Hide player"
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>

          {error && (
            <p style={{ margin: 0, fontSize: '0.78rem', color: '#f29f8f' }}>{error}</p>
          )}

          {/* Seek Bar */}
          <div className="stack-sm" style={{ gap: '0.2rem' }}>
            <input
              type="range"
              min={0}
              max={duration || 1}
              step={1}
              value={Math.min(currentTime, duration || 1)}
              onChange={(e) => seek(Number(e.target.value))}
              aria-label="Seek Surah audio"
              className="morph-range"
            />
            <div className="row-between" style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontVariantNumeric: 'tabular-nums' }}>
              <span>{formatClock(currentTime)}</span>
              <span>{formatClock(duration)}</span>
            </div>
          </div>

          {/* Extended Controls */}
          <div className="row-between" style={{ gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ minHeight: '2rem', padding: '0 0.65rem', fontSize: '0.76rem' }}
              onClick={() => skipBy(-15)}
              aria-label="Rewind 15 seconds"
            >
              <RotateCcw size={13} aria-hidden="true" />
              <span>15s</span>
            </button>
            <button
              type="button"
              className={`btn ${loop ? 'btn-primary' : 'btn-secondary'}`}
              style={{ minHeight: '2rem', padding: '0 0.7rem', fontSize: '0.76rem' }}
              onClick={toggleLoop}
              aria-pressed={loop}
            >
              <Repeat size={13} aria-hidden="true" />
              <span>{loop ? 'Loop On' : 'Loop Off'}</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ minHeight: '2rem', padding: '0 0.65rem', fontSize: '0.76rem' }}
              onClick={() => skipBy(15)}
              aria-label="Forward 15 seconds"
            >
              <RotateCw size={13} aria-hidden="true" />
              <span>15s</span>
            </button>
          </div>

          {/* Surah & Reciter Selectors */}
          <div className="grid-2" style={{ gap: '0.5rem' }}>
            <select
              className="select"
              style={{ minHeight: '2.35rem', fontSize: '0.82rem' }}
              aria-label="Select Surah to play"
              value={currentSurah}
              onChange={(e) => playSurah(Number(e.target.value))}
            >
              {surahs.length > 0
                ? surahs.map((s) => (
                    <option key={s.number} value={s.number}>
                      {s.number}. {s.englishName}
                    </option>
                  ))
                : Array.from({ length: 114 }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>
                      Surah {n}
                    </option>
                  ))}
            </select>

            <select
              className="select"
              style={{ minHeight: '2.35rem', fontSize: '0.82rem' }}
              aria-label="Select Reciter"
              value={reciterId}
              onChange={(e) => setReciter(e.target.value as ReciterId)}
            >
              {RECITERS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
    </aside>
  );
}
