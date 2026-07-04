import { Manuscript, JobHistoryItem } from '../types';

const STORAGE_KEY = 'taller_edicion_manuscripts';
const HISTORY_KEY = 'litera_job_history';

export const saveManuscript = (manuscript: Manuscript): void => {
  const existing = loadManuscripts();
  const index = existing.findIndex(m => m.id === manuscript.id);
  
  if (index >= 0) {
    existing[index] = manuscript;
  } else {
    existing.push(manuscript);
  }
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
};

export const loadManuscripts = (): Manuscript[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

export const deleteManuscript = (id: string): void => {
  const existing = loadManuscripts();
  const filtered = existing.filter(m => m.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  
  // Also clean up history items associated with this manuscript
  const history = loadJobHistory();
  const filteredHistory = history.filter(h => h.manuscriptId !== id);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(filteredHistory));
};

export const createNewManuscript = (): Manuscript => {
  return {
    id: crypto.randomUUID(),
    title: 'Nuevo Borrador',
    content: '',
    lastModified: Date.now(),
  };
};

export const loadJobHistory = (): JobHistoryItem[] => {
  const data = localStorage.getItem(HISTORY_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveJobHistoryItem = (item: JobHistoryItem): void => {
  const existing = loadJobHistory();
  // Avoid duplicate entries if saving same report
  const filtered = existing.filter(e => e.id !== item.id);
  filtered.unshift(item); // Add to the top (most recent)
  localStorage.setItem(HISTORY_KEY, JSON.stringify(filtered));
};

export const deleteJobHistoryItem = (id: string): void => {
  const existing = loadJobHistory();
  const filtered = existing.filter(item => item.id !== id);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(filtered));
};