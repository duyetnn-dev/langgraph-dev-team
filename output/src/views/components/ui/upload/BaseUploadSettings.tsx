import { BaseInput, BaseSelect } from "@components/ui";
import { useNode } from "@craftjs/core";
import { Form, Switch } from "antd";
import React from "react";
import { BaseInputNumber } from "../input/BaseInpuNumber";

export interface BaseUploadImagesCraftProps {
  maxCount: number;
  enableCrop: boolean;
  cropShape: "rect" | "round";
  redirectUrl: string;
  openInNewTab: boolean;
}

const CROP_SHAPE_OPTIONS: {
  value: BaseUploadImagesCraftProps["cropShape"];
  label: string;
}[] = [
  { label: "Cắt ảnh hình vuông", value: "rect" },
  { label: "Cắt ảnh hình tròn", value: "round" }
];

const SettingLabel: React.FC<{ children: React.ReactNode }> = ({
  children
}) => <span className="text-white font-semibold">{children}</span>;

export const BaseUploadImagesSetting: React.FC = () => {
  const [form] = Form.useForm<BaseUploadImagesCraftProps>();

  const {
    actions: { setProp },
    props
  } = useNode(node => ({
    props: node.data.props as BaseUploadImagesCraftProps
  }));

  const handleValuesChange = React.useCallback(
    (changed: Record<string, unknown>) => {
      setProp((p: BaseUploadImagesCraftProps) => {
        Object.assign(p, changed);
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
        <Form.Item
          name="maxCount"
          label={<SettingLabel>Số lượng ảnh</SettingLabel>}
        >
          <BaseInputNumber min={1} max={6} className="w-full!" />
        </Form.Item>

        <Form.Item
          name="cropShape"
          label={<SettingLabel>Hình thức cắt</SettingLabel>}
        >
          <BaseSelect<BaseUploadImagesCraftProps["cropShape"]>
            options={CROP_SHAPE_OPTIONS}
          />
        </Form.Item>

        <Form.Item
          name="redirectUrl"
          label={<SettingLabel>URL / Redirect Link</SettingLabel>}
        >
          <BaseInput placeholder="https://example.com" />
        </Form.Item>

        <div className="grid grid-cols-2 gap-x-3">
          <Form.Item
            name="enableCrop"
            valuePropName="checked"
            label={<SettingLabel>Bật cắt ảnh</SettingLabel>}
            className="mb-0!"
          >
            <Switch />
          </Form.Item>
          <Form.Item
            name="openInNewTab"
            valuePropName="checked"
            label={<SettingLabel>Mở trong tab mới</SettingLabel>}
            className="mb-0!"
          >
            <Switch />
          </Form.Item>
        </div>
      </Form>
    </div>
  );
};
