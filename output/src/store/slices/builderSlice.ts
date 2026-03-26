import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { readBuilderJson, saveBuilderJson } from "@utils/localStorage";

export type CanvasWidth = "desktop" | "tablet" | "mobile";

interface BuilderState {
  pageName: string;
  savedJson: string | null;
  previewMode: boolean;
  canvasWidth: CanvasWidth;
}

const initialState: BuilderState = {
  pageName: "Untitled Page",
  savedJson: readBuilderJson(),
  previewMode: false,
  canvasWidth: "desktop"
};

const builderSlice = createSlice({
  name: "builder",
  initialState,
  reducers: {
    setPageName: (state, { payload }: PayloadAction<string>) => {
      state.pageName = payload;
    },
    saveJson: (state, { payload }: PayloadAction<string>) => {
      state.savedJson = payload;
      saveBuilderJson(payload);
    },
    clearJson: state => {
      state.savedJson = null;
      localStorage.removeItem("pageBuilderJson");
    },
    setPreviewMode: (state, { payload }: PayloadAction<boolean>) => {
      state.previewMode = payload;
    },
    setCanvasWidth: (state, { payload }: PayloadAction<CanvasWidth>) => {
      state.canvasWidth = payload;
    }
  }
});

export const { setPageName, saveJson, clearJson, setPreviewMode, setCanvasWidth } =
  builderSlice.actions;
export default builderSlice.reducer;
