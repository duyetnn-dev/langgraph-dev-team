import { useNode } from "@craftjs/core";
import { Button } from "antd";
import React from "react";
import {
  BaseButtonSettings,
  type BaseButtonCraftProps
} from "./BaseButtonSettings";

export default function BaseButton({
  children,
  color,
  borderColor,
  type,
  size,
  shape,
  danger,
  block,
  ghost,
  disabled
}: BaseButtonCraftProps) {
  const {
    connectors: { connect, drag }
  } = useNode();

  const handleButtonRef = (ref: HTMLElement | null) => {
    if (ref) {
      connect(drag(ref));
    }
  };

  const buttonStyle = React.useMemo<React.CSSProperties>(() => {
    const style: React.CSSProperties = {};
    if (color) style.color = color;
    if (borderColor) style.borderColor = borderColor;
    return style;
  }, [color, borderColor]);

  return (
    <Button
      ref={handleButtonRef}
      type={type}
      size={size}
      shape={shape}
      danger={danger}
      block={block}
      ghost={ghost}
      disabled={disabled}
      style={buttonStyle}
    >
      {children}
    </Button>
  );
}

BaseButton.craft = {
  props: {
    children: "Click me",
    color: "#ffffff",
    borderColor: "",
    type: "primary",
    size: "middle",
    shape: "default",
    danger: false,
    block: false,
    ghost: false,
    disabled: false
  } as BaseButtonCraftProps,
  related: {
    settings: BaseButtonSettings
  }
};
