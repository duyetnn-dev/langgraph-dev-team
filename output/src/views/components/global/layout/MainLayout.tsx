import type { PropsWithChildren } from "react";
import { Layout } from "antd";
import TopMenu from "./TopMenu";
import LeftMenu from "./LeftMenu";
import Footer from "./footer";

const { Content } = Layout;

export default function MainLayout({ children }: PropsWithChildren) {
  return (
    <Layout style={{ minHeight: "100vh" }}>
      <TopMenu />
      <Layout>
        <LeftMenu />
        <Layout>
          <Content className="p-6">
            {children}
          </Content>
          <Footer />
        </Layout>
      </Layout>
    </Layout>
  );
}
