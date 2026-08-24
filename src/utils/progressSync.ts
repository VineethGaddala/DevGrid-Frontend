export const PROGRESS_UPDATED_EVENT = 'devgrid:progress-updated';

export interface ProgressUpdatedDetail {
  completedTechnology: string;
  nextTechnology: string | null;
  updatedAt: number;
}

export const notifyProgressUpdated = (
  completedTechnology: string,
  nextTechnology: string | null,
) => {
  const detail: ProgressUpdatedDetail = {
    completedTechnology,
    nextTechnology,
    updatedAt: Date.now(),
  };

  window.dispatchEvent(new CustomEvent<ProgressUpdatedDetail>(PROGRESS_UPDATED_EVENT, { detail }));
};

export const subscribeToProgressUpdates = (listener: () => void) => {
  window.addEventListener(PROGRESS_UPDATED_EVENT, listener);
  return () => window.removeEventListener(PROGRESS_UPDATED_EVENT, listener);
};
