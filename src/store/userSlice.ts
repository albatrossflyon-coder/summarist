import { createSlice } from "@reduxjs/toolkit";

interface UserState {
  uid: string | null;
  email: string | null;
  isSubscribed: boolean;
  plan: "basic" | "premium" | "premium-plus";
  ready: boolean;
}

const initialState: UserState = {
  uid: null,
  email: null,
  isSubscribed: false,
  plan: "basic",
  ready: false,
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.uid = action.payload.uid;
      state.email = action.payload.email;
      state.ready = true;
    },
    setSubscription: (state, action) => {
      state.isSubscribed = action.payload.isSubscribed;
      state.plan = action.payload.plan;
    },
    clearUser: (state) => {
      state.uid = null;
      state.email = null;
      state.ready = true;  // ready stays true after clearUser
      state.isSubscribed = false;
      state.plan = "basic";
    },
  },
});

export const { setUser, setSubscription, clearUser } = userSlice.actions;
export default userSlice.reducer;
