import React, { createContext, useContext, useMemo, useState } from 'react';

export const DEFAULT_SCENARIOS = {
  catalog: 'normal', // 'normal' | 'loading' | 'error' | 'availability'
  delivery: 'normal', // 'normal' | 'date_closed' | 'slot_full'
  checkout: 'normal', // 'normal' | 'network_error' | 'item_unavailable'
  tracking: 'normal', // 'normal' | 'loading' | 'error'
  brokenImage: false,
};

const DevScenarioContext = createContext({
  scenarios: DEFAULT_SCENARIOS,
  setScenario: () => {},
  resetScenarios: () => {},
});

export function DevScenarioProvider({ children }) {
  const [scenarios, setScenarios] = useState(DEFAULT_SCENARIOS);

  const value = useMemo(
    () => ({
      scenarios: import.meta.env.DEV ? scenarios : DEFAULT_SCENARIOS,
      setScenario: (key, val) => {
        if (!import.meta.env.DEV) return;
        setScenarios((prev) => ({ ...prev, [key]: val }));
      },
      resetScenarios: () => {
        if (!import.meta.env.DEV) return;
        setScenarios(DEFAULT_SCENARIOS);
      },
    }),
    [scenarios],
  );

  return (
    <DevScenarioContext.Provider value={value}>
      {children}
    </DevScenarioContext.Provider>
  );
}

export function useDevScenarios() {
  return useContext(DevScenarioContext);
}
