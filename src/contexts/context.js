import { createContext } from 'react';

export const ActionsContext = createContext({
  actions: { scan: null, write: null },
  setActions: () => {},
});
