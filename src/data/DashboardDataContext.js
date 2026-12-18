import { createContext, useContext } from 'react';

/**
 * Makes the loaded dashboard data available to every section without
 * passing it through props. The value is null while the data is loading.
 */
export const DashboardDataContext = createContext(null);

export function useDashboardData() {
  return useContext(DashboardDataContext);
}
