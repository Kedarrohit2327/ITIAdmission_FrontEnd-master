import apiClient from '../../axios/axios';
import apiClientIti from '../../axios/axiosIti';

/**
 * menuApi
 * All responses shape: ApiResponse<T> { success: bool, message: string, data: T }
 *
 * MenuItem entity fields (top-level, no nested permissions object):
 *   MenuItemId, ParentMenuItemId, MenuTitle, MenuKey, Icon, Route,
 *   DisplayOrder, IsActive, CanView, CanCreate, CanEdit, CanDelete
 */
const menuApi = {
  /**
   * GET /api/menu/user/{userId}?lang=en
   * Returns flat list of MenuItems with permissions for the given user.
   * The stored procedure joins role assignments and returns already-translated
   * MenuTitle based on the lang param.
   */
  getUserMenus: async (userId, lang = 'en') => {
    const response = await apiClientIti.get(`/menu/user/${userId}`, {
      params: { lang },
    });
    return response.data;
  },

  /**
   * GET /api/menu/public?lang=en
   * Returns flat list of public-facing MenuItems (no auth required).
   * Used when no userId is available (unauthenticated visitors).
   */
  getPublicMenu: async (lang = 'en') => {
    const response = await apiClientIti.get(`/menu/user/${0}`, {
      params: { lang },
    });
    return response.data;
  },
};

export default menuApi;
