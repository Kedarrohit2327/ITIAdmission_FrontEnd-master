import apiClientIti from "../../axios/axiosIti";

export const dropdownService = {
  // Fetch dropdown data
  getDropdownData: async (params) => {
    const {
      tableName,
      valueField,
      textField,
      iconField = "",
      descriptionField = "",
      groupField = "",
      includeDefaultOption = true,
      includeAllOption = false,
      filterField = "",
      filterValue = "",
      orderBy = "",
    } = params;

    // Build query parameters
    const queryParams = new URLSearchParams({
      tableName,
      valueField,
      textField,
      includeDefaultOption: String(includeDefaultOption),
      includeAllOption: String(includeAllOption),
      ...(iconField && { iconField }),
      ...(descriptionField && { descriptionField }),
      ...(groupField && { groupField }),
      ...(filterField && { filterField }),
      ...(filterValue && { filterValue }),
      ...(orderBy && { orderByFields: orderBy }),
    });

    try {
      const response = await apiClientIti.get(
        `/base/dropdown-data?${queryParams}`,
      );

      // Transform response to match InputSelect format
      return response.data.Data.map((item) => ({
        value: item.Value || "",
        label: item.Label || "",
        icon: item.Icon || "",
        description: item.Description || "",
        group: item.Group || "",
      }));
    } catch (error) {
      console.error("Error fetching dropdown data:", error);

      const serverData = error.response?.data;
      const code = serverData?.code || error.code || "";
      const status = serverData?.status || error.response?.status || 0;

      const err = new Error(serverData?.message || error.message || "Failed to fetch dropdown data");
      err.code = code;
      err.status = status;
      throw err;
    }
  },

  // Prefetch dropdown data (useful for preloading)
  prefetchDropdownData: async (queryClient, params) => {
    const queryKey = ["dropdown", params.tableName, params.filterValue || ""];

    await queryClient.prefetchQuery({
      queryKey,
      queryFn: () => dropdownService.getDropdownData(params),
    });
  },

  // Invalidate dropdown cache (force refresh)
  invalidateDropdownCache: (queryClient, tableName) => {
    queryClient.invalidateQueries({
      queryKey: ["dropdown", tableName],
    });
  },
};