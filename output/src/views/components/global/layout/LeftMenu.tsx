import { setIsOpenSidebar } from "@/store/slices/appSlice";
import {
  AppstoreOutlined,
  HomeOutlined,
  LayoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  SettingOutlined,
  UserOutlined
} from "@ant-design/icons";
import { useAppDispatch, useAppSelector } from "@store/hooks";
import { Button, Layout, Menu, type MenuProps } from "antd";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import "./style.scss";

const { Sider } = Layout;

type MenuItem = Required<MenuProps>["items"][number];

const menuItems: MenuItem[] = [
  {
    key: "/",
    icon: <HomeOutlined />,
    label: "Home"
  },
  {
    key: "/page-builder",
    icon: <LayoutOutlined />,
    label: "Page Builder"
  },
  {
    key: "management",
    icon: <AppstoreOutlined />,
    label: "Management",
    children: [
      {
        key: "/management/users",
        icon: <UserOutlined />,
        label: "Users"
      }
    ]
  },
  {
    key: "settings",
    icon: <SettingOutlined />,
    label: "Settings",
    children: [
      {
        key: "/settings/profile",
        icon: <UserOutlined />,
        label: "Profile"
      }
    ]
  }
];

export default function LeftMenu() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const isOpenSidebar = useAppSelector(state => state.app.isOpenSidebar);
  const [openKeys, setOpenKeys] = useState<string[]>([]);

  // Reset sub-menus whenever the sidebar closes
  useEffect(() => {
    if (!isOpenSidebar) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setOpenKeys([]);
    }
  }, [isOpenSidebar]);

  const handleMenuClick: MenuProps["onClick"] = ({ key }) => {
    void navigate(key);
  };

  const handleToggle = () => {
    dispatch(setIsOpenSidebar(!isOpenSidebar));
  };

  return (
    <Sider
      collapsed={!isOpenSidebar}
      className="left-menu-sider"
    >
      {/* Scrollable menu area */}
      <div className="left-menu-scroll">
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          openKeys={isOpenSidebar ? openKeys : []}
          onOpenChange={keys => { setOpenKeys(keys); }}
          items={menuItems}
          onClick={handleMenuClick}
          className="left-menu-ant-menu"
        />
      </div>

      {/* Toggle button pinned to the bottom */}
      <div className="left-menu-toggle">
        <Button
          type="text"
          icon={isOpenSidebar ? <MenuFoldOutlined /> : <MenuUnfoldOutlined />}
          onClick={handleToggle}
          className="left-menu-toggle-btn"
        />
      </div>
    </Sider>
  );
}
