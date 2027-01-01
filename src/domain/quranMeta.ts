import type { ReciterId } from './types';

export interface ReciterMeta {
  id: ReciterId;
  name: string;
  style: string;
}

export const RECITERS: ReciterMeta[] = [
  { id: 'ar.alafasy', name: 'Mishary Rashid Alafasy', style: 'Murattal' },
  { id: 'ar.abdulbasitmurattal', name: 'Abdul Basit Abdus Samad', style: 'Murattal' },
  { id: 'ar.husary', name: 'Mahmoud Khalil Al-Husary', style: 'Murattal (Slow)' },
  { id: 'ar.abdurrahmaansudais', name: 'Abdurrahmaan As-Sudais', style: 'Haramain' },
];

export const JUZ_STARTS: { juz: number; surah: number; name: string }[] = [
  { juz: 1, surah: 1, name: 'Al-Fatihah' },
  { juz: 2, surah: 2, name: 'Al-Baqarah' },
  { juz: 3, surah: 2, name: 'Al-Baqarah' },
  { juz: 4, surah: 3, name: 'Ali Imran' },
  { juz: 5, surah: 4, name: 'An-Nisa' },
  { juz: 6, surah: 4, name: 'An-Nisa' },
  { juz: 7, surah: 5, name: 'Al-Ma’idah' },
  { juz: 8, surah: 6, name: 'Al-An’am' },
  { juz: 9, surah: 7, name: 'Al-A’raf' },
  { juz: 10, surah: 8, name: 'Al-Anfal' },
  { juz: 11, surah: 9, name: 'At-Tawbah' },
  { juz: 12, surah: 11, name: 'Hud' },
  { juz: 13, surah: 12, name: 'Yusuf' },
  { juz: 14, surah: 15, name: 'Al-Hijr' },
  { juz: 15, surah: 17, name: 'Al-Isra' },
  { juz: 16, surah: 18, name: 'Al-Kahf' },
  { juz: 17, surah: 21, name: 'Al-Anbiya' },
  { juz: 18, surah: 23, name: 'Al-Mu’minun' },
  { juz: 19, surah: 25, name: 'Al-Furqan' },
  { juz: 20, surah: 27, name: 'An-Naml' },
  { juz: 21, surah: 29, name: 'Al-Ankabut' },
  { juz: 22, surah: 33, name: 'Al-Ahzab' },
  { juz: 23, surah: 36, name: 'Ya-Sin' },
  { juz: 24, surah: 39, name: 'Az-Zumar' },
  { juz: 25, surah: 41, name: 'Fussilat' },
  { juz: 26, surah: 46, name: 'Al-Ahqaf' },
  { juz: 27, surah: 51, name: 'Adh-Dhariyat' },
  { juz: 28, surah: 58, name: 'Al-Mujadila' },
  { juz: 29, surah: 67, name: 'Al-Mulk' },
  { juz: 30, surah: 78, name: 'An-Naba' },
];

export function buildAyahAudioUrl(reciterId: ReciterId, globalAyahNumber: number): string {
  return `https://cdn.islamic.network/quran/audio/128/${reciterId}/${globalAyahNumber}.mp3`;
}
