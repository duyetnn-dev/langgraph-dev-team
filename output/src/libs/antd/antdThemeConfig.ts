import type { ThemeConfig } from "antd";

const antdThemeConfig: ThemeConfig = {
  token: {
    fontFamily:
      "'Public Sans', system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
    fontSize: 14
  },
  components: {
    Input: {
      borderRadius: 6
    },
    Button: {
      borderRadius: 6
    },
    Layout: {
      headerBg: "#ffffff",
      siderBg: "#ffffff",
      footerBg: "#f9fafb"
    },
    Menu: {
      itemBorderRadius: 6,
      subMenuItemBorderRadius: 6
    }
  }
};

export default antdThemeConfig;
