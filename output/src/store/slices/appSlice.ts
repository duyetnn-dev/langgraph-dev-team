import { createSlice } from "@reduxjs/toolkit";
import { readSidebarState, saveSidebarState } from "@utils/localStorage";

interface InitialState {
  isOpenSidebar: boolean;
}

export const initialState: InitialState = {
  isOpenSidebar: readSidebarState()
};

const appSliceReducer = createSlice({
  name: "app",
  initialState,
  reducers: {
    setIsOpenSidebar: (state, { payload }) => {
      state.isOpenSidebar = payload;
      saveSidebarState(payload);
    }
  }
});

export const { setIsOpenSidebar } = appSliceReducer.actions;
export default appSliceReducer.reducer;
