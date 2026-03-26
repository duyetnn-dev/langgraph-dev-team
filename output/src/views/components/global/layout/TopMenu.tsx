import logo from "@/assets/images/logo.svg";
import { logout } from "@/store/slices/authSlice";
import { LogoutOutlined, UserOutlined } from "@ant-design/icons";
import { useAppDispatch, useAppSelector } from "@store/hooks";
import {
  Avatar,
  Dropdown,
  Layout,
  type MenuProps,
  Space
} from "antd";

const { Header } = Layout;

export default function TopMenu() {
  const dispatch = useAppDispatch();
  const userProfile = useAppSelector(state => state.auth.userProfile);

  const userMenuItems: MenuProps["items"] = [
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: "Logout",
      onClick: () => dispatch(logout())
    }
  ];

  return (
    <Header className="flex items-center justify-between px-4" style={{ background: "#fff", borderBottom: "1px solid #f0f0f0" }}>
      {/* Left: Logo */}
      <img src={logo} alt="Logo" className="h-8" />

      {/* Right: Avatar + Name */}
      <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" trigger={["click"]}>
        <Space className="cursor-pointer select-none">
          <Avatar icon={<UserOutlined />} src={userProfile?.avatar} />
          <span className="text-sm font-medium">{userProfile?.fullName ?? "User"}</span>
        </Space>
      </Dropdown>
    </Header>
  );
}
