// import { createSlice } from '@reduxjs/toolkit';
// import type { PayloadAction } from '@reduxjs/toolkit';

// interface AuthState {
//   token: string | null;
//   tenantId: string | null;
// }

// const initialState: AuthState = {
//   token: null,
//   tenantId: null,
// };

// const authSlice = createSlice({
//   name: 'auth',
//   initialState,
//   reducers: {
//     setAuth(state, action: PayloadAction<AuthState>) {
//       state.token = action.payload.token;
//       state.tenantId = action.payload.tenantId;
//       if (action.payload.tenantId) {
//         localStorage.setItem('tenantId', action.payload.tenantId);
//       } else {
//         localStorage.removeItem('tenantId');
//       }
//     },
//     logout(state) {
//       state.token = null;
//       state.tenantId = null;
//       localStorage.removeItem('tenantId');
//     },
//   },
// });

// export const { setAuth, logout } = authSlice.actions;
// export default authSlice.reducer;


import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

interface AuthState {
  token: string | null;
  tenantId: string | null;
}

const initialState: AuthState = {
  token: null,
  tenantId: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuth(state:any, action: PayloadAction<AuthState>) {
      state.token = action.payload.token;
      state.tenantId = action.payload.tenantId;
      if (action.payload.tenantId) {
        localStorage.setItem('tenantId', action.payload.tenantId);
      } else {
        localStorage.removeItem('tenantId');
      }
    },
    logout(state:any) {
      state.token = null;
      state.tenantId = null;
      localStorage.removeItem('token');
      localStorage.removeItem('tenantId');
    },
  },
});

export const { setAuth, logout } = authSlice.actions;
export default authSlice.reducer;