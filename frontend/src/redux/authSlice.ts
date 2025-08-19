import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

interface AuthState {
  token: string | null;
  tenantId: string | null;
  userType: 'admin' | 'employee' | null;
}

const initialState: AuthState = {
  token: null,
  tenantId: null,
  userType: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuth(state, action: PayloadAction<AuthState>) {
      state.token = action.payload.token;
      state.tenantId = action.payload.tenantId;
      state.userType = action.payload.userType;
      if (action.payload.tenantId) {
        localStorage.setItem('tenantId', action.payload.tenantId);
      } else {
        localStorage.removeItem('tenantId');
      }
      if (action.payload.userType) {
        localStorage.setItem('userType', action.payload.userType);
      } else {
        localStorage.removeItem('userType');
      }
    },
    logout(state) {
      state.token = null;
      state.tenantId = null;
      state.userType = null;
      localStorage.removeItem('token');
      localStorage.removeItem('tenantId');
      localStorage.removeItem('userType');
    },
  },
});

export const { setAuth, logout } = authSlice.actions;
export default authSlice.reducer;