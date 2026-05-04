import apiClient from '../../axios/axios';

/**
 * userApi
 * All endpoints operate on the currently authenticated user's usertype assignments.
 * Responses shape: ApiResponse<T> { success: bool, message: string, data: T }
 */
const userApi = {
  /**
   * GET /api/user/{userId}/usertypes
   * Returns: List<UserAndUserTypeMapping>
   * Fields: usertypeID, usertypeName, description, isPrimary, assignedDate
   */
  getUserUsertypes: async (userId) => {
    const response = await apiClient.get(`/user/${userId}/usertypes`);
    return response.data;
  },

  /**
   * POST /api/user/assign-usertype
   * Body: { userId, usertypeID }
   * Returns: ApiResponse<SpResult> { success, message }
   */
  assignUsertype: async (userId, usertypeID) => {
    const response = await apiClient.post('/user/assign-usertype', { userId, usertypeID });
    return response.data;
  },

  /**
   * POST /api/user/remove-usertype
   * Body: { userId, usertypeID }
   * Returns: ApiResponse<SpResult> { success, message }
   */
  removeUsertype: async (userId, usertypeID) => {
    const response = await apiClient.post('/user/remove-usertype', { userId, usertypeID });
    return response.data;
  },
};

export default userApi;
