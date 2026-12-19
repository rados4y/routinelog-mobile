import { createContext, useContext, type ReactNode } from 'react';
import type { OccurrenceStatus } from '../domain/models';
import type { EntryMode } from '../domain/entry';
import { nextStatus } from '../domain/status';
import { routineStore } from '../store/useRoutines';

type Actions = {
  cycleStatus(id: string, date: string, mode?: EntryMode): void;
  requestStatus(
    id: string,
    date: string,
    status: OccurrenceStatus,
    mode?: EntryMode,
  ): void;
};
const Context = createContext<Actions | null>(null);
export function useRoutineActions() {
  const value = useContext(Context);
  if (!value) throw new Error('Routine action provider unavailable.');
  return value;
}
export function RoutineActionsProvider({ children }: { children: ReactNode }) {
  const requestStatus: Actions['requestStatus'] = (
    id,
    date,
    status,
    mode = 'scheduled',
  ) => {
    void routineStore.getState().setStatus(id, date, status, undefined, mode);
  };
  const cycleStatus: Actions['cycleStatus'] = (id, date, mode) => {
    const log = routineStore
      .getState()
      .logs.find((item) => item.routineId === id && item.scheduledFor === date);
    requestStatus(id, date, nextStatus(log?.status), mode);
  };
  return (
    <Context.Provider value={{ requestStatus, cycleStatus }}>
      {children}
    </Context.Provider>
  );
}
