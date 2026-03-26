import { CloseOutlined, MenuOutlined } from "@ant-design/icons";
import { useNode } from "@craftjs/core";
import { Button, Drawer } from "antd";
import React from "react";
import { MenuSettings, type MenuCraftProps } from "./MenuSettings";

const DEFAULT_MENU_ITEMS = [
  { label: "Home", link: "/" },
  { label: "About", link: "/about" },
  { label: "Services", link: "/services" },
  { label: "Contact", link: "/contact" }
];

const defaultProps: MenuCraftProps = {
  logo: "",
  logoRedirectUrl: "",
  logoOpenInNewTab: false,
  menuItems: DEFAULT_MENU_ITEMS,
  showCTA: true,
  ctaText: "Get Started",
  ctaLink: "/signup",
  backgroundColor: "#ffffff",
  textColor: "#1f2937",
  isSticky: false
};

export default function Menu({
  logo,
  logoRedirectUrl,
  logoOpenInNewTab,
  menuItems,
  showCTA,
  ctaText,
  ctaLink,
  backgroundColor,
  textColor,
  isSticky
}: MenuCraftProps) {
  const {
    connectors: { connect, drag }
  } = useNode();

  const [drawerOpen, setDrawerOpen] = React.useState(false);

  const handleRef = React.useCallback(
    (ref: HTMLElement | null) => {
      if (ref) {
        connect(drag(ref));
      }
    },
    [connect, drag]
  );

  const toggleDrawer = React.useCallback(() => {
    setDrawerOpen(prev => !prev);
  }, []);

  const closeDrawer = React.useCallback(() => {
    setDrawerOpen(false);
  }, []);

  const headerStyle = React.useMemo<React.CSSProperties>(
    () => ({
      backgroundColor,
      color: textColor,
      ...(isSticky ? { position: "sticky" as const, top: 0, zIndex: 50 } : {})
    }),
    [backgroundColor, textColor, isSticky]
  );

  const linkStyle = React.useMemo<React.CSSProperties>(
    () => ({ color: textColor }),
    [textColor]
  );

  const renderLogo = React.useMemo(() => {
    const logoElement = logo ? (
      <img
        src={logo}
        alt="Logo"
        className="h-8 w-auto max-w-35 object-contain"
      />
    ) : (
      <span className="text-xl font-bold" style={linkStyle}>
        Logo
      </span>
    );

    if (logoRedirectUrl) {
      return (
        <a
          href={logoRedirectUrl}
          target={logoOpenInNewTab ? "_blank" : undefined}
          rel={logoOpenInNewTab ? "noopener noreferrer" : undefined}
          className="no-underline"
          onClick={e => {
            e.preventDefault();
          }}
        >
          {logoElement}
        </a>
      );
    }

    return logoElement;
  }, [logo, linkStyle, logoRedirectUrl, logoOpenInNewTab]);

  const renderNavItems = React.useMemo(
    () =>
      menuItems.map((item, index) => (
        <a
          key={index}
          href={item.link}
          className="px-3 py-2 text-sm font-medium transition-opacity duration-200 hover:opacity-70 no-underline"
          style={linkStyle}
          onClick={e => {
            e.preventDefault();
          }}
        >
          {item.label}
        </a>
      )),
    [menuItems, linkStyle]
  );

  const renderMobileNavItems = React.useMemo(
    () =>
      menuItems.map((item, index) => (
        <a
          key={index}
          href={item.link}
          className="block px-4 py-3 text-base font-medium transition-colors duration-200 hover:bg-gray-100 rounded-md no-underline"
          style={linkStyle}
          onClick={(e: React.MouseEvent) => {
            e.preventDefault();
            closeDrawer();
          }}
        >
          {item.label}
        </a>
      )),
    [menuItems, linkStyle, closeDrawer]
  );

  const renderCTA = React.useCallback(
    (size: "middle" | "large" = "middle") => {
      if (!showCTA) return null;
      return (
        <a
          href={ctaLink}
          onClick={e => {
            e.preventDefault();
          }}
          className="no-underline"
        >
          <Button type="primary" size={size}>
            {ctaText}
          </Button>
        </a>
      );
    },
    [showCTA, ctaText, ctaLink]
  );

  return (
    <header
      ref={handleRef}
      style={headerStyle}
      className="w-full shadow-sm transition-all duration-300"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        {/* Logo */}
        <div className="flex shrink-0 items-center">{renderLogo}</div>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1 md:flex">
          {renderNavItems}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden items-center md:flex">{renderCTA()}</div>

        {/* Mobile Hamburger */}
        <div className="flex items-center md:hidden">
          <Button
            type="text"
            icon={<MenuOutlined style={{ fontSize: 20, color: textColor }} />}
            onClick={toggleDrawer}
            className="flex items-center justify-center"
          />
        </div>
      </div>

      {/* Mobile Drawer */}
      <Drawer
        title={renderLogo}
        placement="right"
        onClose={closeDrawer}
        open={drawerOpen}
        size={280}
        closeIcon={<CloseOutlined />}
        styles={{
          body: { padding: "12px 0" }
        }}
      >
        <nav className="flex flex-col gap-1 px-2">{renderMobileNavItems}</nav>

        {showCTA && (
          <div className="mt-4 px-4">
            <a
              href={ctaLink}
              onClick={e => {
                e.preventDefault();
              }}
              className="no-underline block"
            >
              <Button type="primary" size="large" block>
                {ctaText}
              </Button>
            </a>
          </div>
        )}
      </Drawer>
    </header>
  );
}

Menu.craft = {
  displayName: "Menu",
  props: defaultProps,
  related: {
    settings: MenuSettings
  }
};
