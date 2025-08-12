import { configureStore } from '@reduxjs/toolkit';
import { leadApi } from './lead.api';
import { taskApi } from '../redux/apis/taskApi';
import authReducer from '../redux/authSlice';

const reduxStore = configureStore({
  reducer: {
    auth: authReducer,
    [leadApi.reducerPath]: leadApi.reducer,
    [taskApi.reducerPath]: taskApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(leadApi.middleware, taskApi.middleware),
});

export type RootState = ReturnType<typeof reduxStore.getState>;
export type AppDispatch = typeof reduxStore.dispatch;

export default reduxStore;
