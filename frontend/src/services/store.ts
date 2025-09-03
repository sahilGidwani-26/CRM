import { configureStore } from '@reduxjs/toolkit';
import { leadApi } from './lead.api';
import { taskApi } from '../redux/apis/taskApi';
import authReducer from '../redux/authSlice';
import { userApi } from '@/redux/apis/userApi';

const reduxStore = configureStore({
  reducer: {
    auth: authReducer,
    [leadApi.reducerPath]: leadApi.reducer,
    [taskApi.reducerPath]: taskApi.reducer,
    [userApi.reducerPath]: userApi.reducer
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(leadApi.middleware, taskApi.middleware, userApi.middleware),
});

export type RootState = ReturnType<typeof reduxStore.getState>;
export type AppDispatch = typeof reduxStore.dispatch;

export default reduxStore;
