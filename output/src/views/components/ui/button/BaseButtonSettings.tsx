import { BaseInput, BaseSelect } from "@components/ui";
import { useNode } from "@craftjs/core";
import { ColorPicker, Form, Switch } from "antd";
import React from "react";

export interface BaseButtonCraftProps {
  children: string;
  color: string;
  borderColor: string;
  type: "primary" | "default" | "dashed" | "link" | "text";
  size: "large" | "middle" | "small";
  shape: "default" | "circle" | "round";
  danger: boolean;
  block: boolean;
  ghost: boolean;
  disabled: boolean;
}

const BUTTON_TYPE_OPTIONS: {
  value: BaseButtonCraftProps["type"];
  label: string;
}[] = [
  { value: "primary", label: "Primary" },
  { value: "default", label: "Default" },
  { value: "dashed", label: "Dashed" },
  { value: "link", label: "Link" },
  { value: "text", label: "Text" }
];

const BUTTON_SIZE_OPTIONS: {
  value: BaseButtonCraftProps["size"];
  label: string;
}[] = [
  { value: "large", label: "Large" },
  { value: "middle", label: "Middle" },
  { value: "small", label: "Small" }
];

const BUTTON_SHAPE_OPTIONS: {
  value: BaseButtonCraftProps["shape"];
  label: string;
}[] = [
  { value: "default", label: "Default" },
  { value: "round", label: "Round" },
  { value: "circle", label: "Circle" }
];

const SettingLabel: React.FC<{ children: React.ReactNode }> = ({
  children
}) => <span className="text-white font-semibold">{children}</span>;

export const BaseButtonSettings: React.FC = () => {
  const [form] = Form.useForm<BaseButtonCraftProps>();

  const {
    actions: { setProp },
    props
  } = useNode(node => ({
    props: node.data.props as BaseButtonCraftProps
  }));

  const handleValuesChange = React.useCallback(
    (changed: Record<string, unknown>) => {
      setProp((p: BaseButtonCraftProps) => {
        const normalized = { ...changed };

        if (
          normalized.borderColor &&
          typeof normalized.borderColor === "object"
        ) {
          normalized.borderColor = (
            normalized.borderColor as { toHexString: () => string }
          ).toHexString();
        }

        Object.assign(p, normalized);
      });
    },
    [setProp]
  );

  return (
    <div className="p-2">
      <Form
        form={form}
        layout="vertical"
        initialValues={props}
        onValuesChange={handleValuesChange}
      >
        {/* Text */}
        <Form.Item
          name="children"
          label={<SettingLabel>Nội dung</SettingLabel>}
        >
          <BaseInput />
        </Form.Item>

        {/* 2-column grid: Color onwards */}
        <div className="grid grid-cols-2 gap-x-3">
          {/* Color */}
          <Form.Item name="color" label={<SettingLabel>Màu chữ</SettingLabel>}>
            <BaseInput type="color" />
          </Form.Item>

          {/* Border Color */}
          <Form.Item
            name="borderColor"
            label={<SettingLabel>Màu viền</SettingLabel>}
          >
            <ColorPicker format="hex" showText className="w-full" />
          </Form.Item>

          {/* Type */}
          <Form.Item name="type" label={<SettingLabel>Loại</SettingLabel>}>
            <BaseSelect<BaseButtonCraftProps["type"]>
              options={BUTTON_TYPE_OPTIONS}
            />
          </Form.Item>

          {/* Size */}
          <Form.Item
            name="size"
            label={<SettingLabel>Kích thước</SettingLabel>}
          >
            <BaseSelect<BaseButtonCraftProps["size"]>
              options={BUTTON_SIZE_OPTIONS}
            />
          </Form.Item>

          {/* Shape */}
          <Form.Item
            name="shape"
            label={<SettingLabel>Hình dạng</SettingLabel>}
          >
            <BaseSelect<BaseButtonCraftProps["shape"]>
              options={BUTTON_SHAPE_OPTIONS}
            />
          </Form.Item>

          {/* Block */}
          <Form.Item
            name="block"
            valuePropName="checked"
            label={<SettingLabel>Block (full width)</SettingLabel>}
          >
            <Switch />
          </Form.Item>
        </div>

        {/* 3-column row: Danger / Ghost / Disabled */}
        <div className="grid grid-cols-3 gap-x-3">
          <Form.Item
            name="danger"
            valuePropName="checked"
            label={<SettingLabel>Danger</SettingLabel>}
            className="mb-0!"
          >
            <Switch />
          </Form.Item>

          <Form.Item
            name="ghost"
            valuePropName="checked"
            label={<SettingLabel>Ghost</SettingLabel>}
            className="mb-0!"
          >
            <Switch />
          </Form.Item>

          <Form.Item
            name="disabled"
            valuePropName="checked"
            label={<SettingLabel>Disabled</SettingLabel>}
            className="mb-0!"
          >
            <Switch />
          </Form.Item>
        </div>
      </Form>
    </div>
  );
};
