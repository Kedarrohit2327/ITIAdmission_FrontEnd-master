import apiClient from '../../axios/axios';

/**
 * usertypeApi
 * Fetches the master list of all available usertypes for assignment dropdowns.
 * Responses shape: ApiResponse<T> { success: bool, message: string, data: T }
 */
const usertypeApi = {
  /**
   * GET /api/usertype/all
   * Returns: List<UserType>
   * Fields: usertypeID, usertypeName, description, isActive
   */
  getAll: async () => {
    const response = await apiClient.get('/usertype/all');
    return response.data;
  },
};

export default usertypeApi;
