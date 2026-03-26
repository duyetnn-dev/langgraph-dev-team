import ScrollToTop from "@components/global/ScrollToTop.tsx";
import antdThemeConfig from "@libs/antd/antdThemeConfig.ts";
import { ConfigProvider } from "antd";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router";
import { ToastContainer } from "react-toastify";
import App from "./App.tsx";
import { store } from "./store/store.ts";

import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <ScrollToTop>
          <ConfigProvider theme={antdThemeConfig}>
            <ToastContainer position="top-right" autoClose={3000} />
            <App />
          </ConfigProvider>
        </ScrollToTop>
      </BrowserRouter>
    </Provider>
  </StrictMode>
);
