import { useQuery } from "@tanstack/react-query";
import { dropdownService } from "../../services/base/dropdownService";

// Hook for dropdown queries
export const useDropdown = (config) => {
  const {
    tableName,
    valueField,
    textField,
    iconField = "",
    descriptionField = "",
    groupField = "",
    includeDefaultOption = false,
    includeAllOption = false,
    filterField = "",
    filterValue = "",
    orderBy = "",
    enabled = true, // Control when query runs
    staleTime, // Override default staleTime
    gcTime, // Override default gcTime
    refetchInterval, // Auto-refetch interval
  } = config;

  // Create unique query key based on parameters
  const queryKey = [
    "dropdown",
    tableName,
    filterValue || "",
    filterField || "",
    includeDefaultOption,
    includeAllOption,
  ];

  const query = useQuery({
    queryKey,
    queryFn: async () =>
      dropdownService.getDropdownData({
        tableName,
        valueField,
        textField,
        iconField,
        descriptionField,
        groupField,
        includeDefaultOption,
        includeAllOption,
        filterField,
        filterValue,
        orderBy: orderBy || textField,
      }),
    meta: { hideLoader: true },
    enabled: enabled && !!tableName, // Only run if enabled and tableName exists
    staleTime,
    gcTime,
    refetchInterval,

    retry: (failureCount, error) => {
      const status = error.status || 0;
      const code = error.code || "";
      if (status === 404 || error.message?.includes("404")) return false;
      if (status === 408 || status === 503 || status === 504) return false;
      if (code === "DB_TIMEOUT" || code === "TIMEOUT") return false;
      return failureCount < 1;
    },
    retryDelay: 1500,
  });

  return {
    data: query.data || [],
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error?.message || null,
    refetch: query.refetch,
    isSuccess: query.isSuccess,
  };
};

// Hook for multiple dropdown queries
export const useDropdownMultiples = (configs) => {
  const queries = configs.map((config) => useDropdown(config));

  return {
    queries,
    isLoading: queries.some((q) => q.isLoading),
    isError: queries.some((q) => q.isError),
    errors: queries.filter((q) => q.isError).map((q) => q.error),
  };
};

// const { queries, isLoading, isError } = useMultipleDropdowns([
//   { tableName: 'Master_Country', valueField: 'CountryId', textField: 'CountryName' },
//   { tableName: 'Master_Gender', valueField: 'GenderId', textField: 'GenderName' },
//   { tableName: 'Master_Department', valueField: 'DeptId', textField: 'DeptName' }
// ]);