import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { CrmUser } from '../../services/apiservices/authApi';

interface AuthState {
  token: string | null;
  user: CrmUser | null;
  permissions: ModulePermission[];
  isLoggedIn: boolean;
}

const initialState: AuthState = {
  token: null,
  user: null,
  permissions: [],
  isLoggedIn: false,
};

export type ModulePermission = {
  module_id: number;
  module_key: string;
  module_name: string;
  group_name: string;
  role: string;
  can_view: boolean;
  can_add: boolean;
  can_edit: boolean;
  can_delete: boolean;
  is_visible_view: boolean;
  is_visible_add: boolean;
  is_visible_edit: boolean;
  is_visible_delete: boolean;
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setLogin: (
      state,
      action: PayloadAction<{ token: string; user: CrmUser; permissions: ModulePermission[] }>,
    ) => {
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.permissions = action.payload.permissions ?? [];
      state.isLoggedIn = true;
    },
    updateUser: (state, action: PayloadAction<Partial<CrmUser>>) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
    logout: state => {
      state.token = null;
      state.user = null;
      state.permissions = [];
      state.isLoggedIn = false;
    },
  },
});

export const { setLogin, updateUser, logout } = authSlice.actions;
export default authSlice.reducer;
