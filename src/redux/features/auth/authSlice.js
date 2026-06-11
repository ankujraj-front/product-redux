import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { getAuthUser, loginUser } from "../../../services/authService";

const AUTH_STORAGE_KEY = "shopsphere_auth";

const loadSavedAuth = () => {
  try {
    const savedAuth = localStorage.getItem(AUTH_STORAGE_KEY);
    return savedAuth ? JSON.parse(savedAuth) : null;
  } catch {
    return null;
  }
};

const saveAuth = (auth) => {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth));
};

const clearSavedAuth = () => {
  localStorage.removeItem(AUTH_STORAGE_KEY);
};

const savedAuth = loadSavedAuth();

const initialState = {
  user: savedAuth?.user || null,
  accessToken: savedAuth?.accessToken || null,
  refreshToken: savedAuth?.refreshToken || null,
  status: "idle",
  error: null,
};

export const login = createAsyncThunk("auth/login", async (credentials) => {
  const data = await loginUser(credentials);

  return {
    user: {
      id: data.id,
      username: data.username,
      email: data.email,
      firstName: data.firstName,
      lastName: data.lastName,
      image: data.image,
    },
    accessToken: data.accessToken,
    refreshToken: data.refreshToken,
  };
});

export const fetchAuthUser = createAsyncThunk(
  "auth/fetchAuthUser",
  async (_, { getState }) => {
    const { accessToken } = getState().auth;
    const data = await getAuthUser(accessToken);

    return {
      id: data.id,
      username: data.username,
      email: data.email,
      firstName: data.firstName,
      lastName: data.lastName,
      image: data.image,
    };
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.status = "idle";
      state.error = null;
      clearSavedAuth();
    },
    clearAuthError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = "authenticated";
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.refreshToken = action.payload.refreshToken;
        saveAuth(action.payload);
      })
      .addCase(login.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message;
      })
      .addCase(fetchAuthUser.fulfilled, (state, action) => {
        state.user = action.payload;
        saveAuth({
          user: action.payload,
          accessToken: state.accessToken,
          refreshToken: state.refreshToken,
        });
      })
      .addCase(fetchAuthUser.rejected, (state) => {
        state.user = null;
        state.accessToken = null;
        state.refreshToken = null;
        state.status = "idle";
        clearSavedAuth();
      });
  },
});

export const { logout, clearAuthError } = authSlice.actions;

export default authSlice.reducer;
