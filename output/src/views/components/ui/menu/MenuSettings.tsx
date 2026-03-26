import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import { BaseInput } from "@components/ui";
import { useNode } from "@craftjs/core";
import type { UploadFile } from "antd";
import {
  Button,
  ColorPicker,
  Divider,
  Form,
  Space,
  Switch,
  Typography
} from "antd";
import React from "react";
import UploadImages from "../upload/UploadImages";

export interface MenuItem {
  label: string;
  link: string;
}

export interface MenuCraftProps {
  logo: string;
  logoRedirectUrl: string;
  logoOpenInNewTab: boolean;
  menuItems: MenuItem[];
  showCTA: boolean;
  ctaText: string;
  ctaLink: string;
  backgroundColor: string;
  textColor: string;
  isSticky: boolean;
}

const SettingLabel: React.FC<{ children: React.ReactNode }> = ({
  children
}) => <span className="text-white font-semibold">{children}</span>;

export const MenuSettings: React.FC = () => {
  const [form] = Form.useForm<MenuCraftProps>();

  const {
    actions: { setProp },
    props
  } = useNode(node => ({
    props: node.data.props as MenuCraftProps
  }));

  const handleValuesChange = React.useCallback(
    (changed: Record<string, unknown>) => {
      // Menu item edits are handled by handleMenuItemChange — skip here
      // to avoid overwriting the array with a sparse object from AntD Form.
      if ("menuItems" in changed) return;

      setProp((p: MenuCraftProps) => {
        const normalized = { ...changed };

        if (
          normalized.backgroundColor &&
          typeof normalized.backgroundColor === "object"
        ) {
          normalized.backgroundColor = (
            normalized.backgroundColor as { toHexString: () => string }
          ).toHexString();
        }

        if (normalized.textColor && typeof normalized.textColor === "object") {
          normalized.textColor = (
            normalized.textColor as { toHexString: () => string }
          ).toHexString();
        }

        Object.assign(p, normalized);
      });
    },
    [setProp]
  );

  const handleAddMenuItem = React.useCallback(() => {
    setProp((p: MenuCraftProps) => {
      p.menuItems = [...p.menuItems, { label: "New Item", link: "#" }];
    });
    form.setFieldsValue({
      menuItems: [
        ...form.getFieldValue("menuItems"),
        { label: "New Item", link: "#" }
      ]
    });
  }, [setProp, form]);

  const handleRemoveMenuItem = React.useCallback(
    (index: number) => {
      setProp((p: MenuCraftProps) => {
        p.menuItems = p.menuItems.filter((_, i) => i !== index);
      });
      const current: MenuItem[] = form.getFieldValue("menuItems");
      form.setFieldsValue({
        menuItems: current.filter((_, i) => i !== index)
      });
    },
    [setProp, form]
  );

  const handleMenuItemChange = React.useCallback(
    (index: number, field: keyof MenuItem, value: string) => {
      setProp((p: MenuCraftProps) => {
        p.menuItems = p.menuItems.map((item, i) =>
          i === index ? { ...item, [field]: value } : item
        );
      });
    },
    [setProp]
  );

  const initialLogoFileList = React.useMemo<UploadFile[]>(
    () =>
      props.logo
        ? [{ uid: "-1", name: "logo.png", status: "done", url: props.logo }]
        : [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const handleLogoChange = React.useCallback(
    (fileList: UploadFile[]) => {
      if (fileList.length === 0) {
        setProp((p: MenuCraftProps) => {
          p.logo = "";
        });
        return;
      }

      const file = fileList[0];
      if (!file) return;

      if (file.originFileObj) {
        const reader = new FileReader();
        reader.readAsDataURL(file.originFileObj);
        reader.onload = () => {
          setProp((p: MenuCraftProps) => {
            p.logo = reader.result as string;
          });
        };
      } else if (file.url) {
        setProp((p: MenuCraftProps) => {
          p.logo = file.url!;
        });
      }
    },
    [setProp]
  );

  return (
    <div className="p-2">
      {/* Logo Upload */}
      <div className="mb-4">
        <div className="mb-1">
          <SettingLabel>Logo</SettingLabel>
        </div>
        <UploadImages
          maxCount={1}
          enableCrop
          cropShape="rect"
          defaultFileList={initialLogoFileList}
          onChange={handleLogoChange}
        />
      </div>

      <Form
        form={form}
        layout="vertical"
        initialValues={props}
        onValuesChange={handleValuesChange}
      >
        <Form.Item
          name="logoRedirectUrl"
          label={<SettingLabel>Logo Link</SettingLabel>}
        >
          <BaseInput placeholder="https://example.com" />
        </Form.Item>

        <Form.Item
          name="logoOpenInNewTab"
          valuePropName="checked"
          label={<SettingLabel>Open in new tab</SettingLabel>}
        >
          <Switch />
        </Form.Item>

        <Divider className="border-[#2d2d4e] my-3" />

        {/* Menu Items */}
        <div className="mb-3">
          <div className="flex items-center justify-between mb-2">
            <SettingLabel>Menu Items</SettingLabel>
            <Button
              type="primary"
              size="small"
              icon={<PlusOutlined />}
              onClick={handleAddMenuItem}
            >
              Add
            </Button>
          </div>

          {props.menuItems.map((_item, index) => (
            <div
              key={index}
              className="mb-2 rounded border border-[#2d3a5e] bg-[#1e2a4a] p-2"
            >
              <div className="flex items-center justify-between mb-1">
                <Typography.Text className="text-xs text-white!">
                  Item {index + 1}
                </Typography.Text>
                <Button
                  type="text"
                  size="small"
                  danger
                  icon={<DeleteOutlined />}
                  onClick={() => {
                    handleRemoveMenuItem(index);
                  }}
                />
              </div>
              <Space orientation="vertical" className="w-full" size={4}>
                <Form.Item
                  name={["menuItems", index, "label"]}
                  className="mb-0!"
                >
                  <BaseInput
                    placeholder="Label"
                    size="middle"
                    onChange={e => {
                      handleMenuItemChange(index, "label", e.target.value);
                    }}
                  />
                </Form.Item>
                <Form.Item
                  name={["menuItems", index, "link"]}
                  className="mb-0!"
                >
                  <BaseInput
                    placeholder="Link (e.g. /about)"
                    size="middle"
                    onChange={e => {
                      handleMenuItemChange(index, "link", e.target.value);
                    }}
                  />
                </Form.Item>
              </Space>
            </div>
          ))}
        </div>

        <Divider className="border-[#2d2d4e] my-3" />

        {/* CTA Section */}
        <Form.Item
          name="showCTA"
          valuePropName="checked"
          label={<SettingLabel>Show CTA Button</SettingLabel>}
        >
          <Switch />
        </Form.Item>

        {props.showCTA && (
          <div className="grid grid-cols-2 gap-x-3">
            <Form.Item
              name="ctaText"
              label={<SettingLabel>CTA Text</SettingLabel>}
            >
              <BaseInput />
            </Form.Item>
            <Form.Item
              name="ctaLink"
              label={<SettingLabel>CTA Link</SettingLabel>}
            >
              <BaseInput placeholder="/signup" />
            </Form.Item>
          </div>
        )}

        <Divider className="border-[#2d2d4e] my-3" />

        {/* Appearance */}
        <div className="grid grid-cols-2 gap-x-3">
          <Form.Item
            name="backgroundColor"
            label={<SettingLabel>Background</SettingLabel>}
          >
            <ColorPicker format="hex" showText className="w-full" />
          </Form.Item>

          <Form.Item
            name="textColor"
            label={<SettingLabel>Text Color</SettingLabel>}
          >
            <ColorPicker format="hex" showText className="w-full" />
          </Form.Item>
        </div>

        {/* Sticky */}
        <Form.Item
          name="isSticky"
          valuePropName="checked"
          label={<SettingLabel>Sticky Header</SettingLabel>}
          className="mb-0!"
        >
          <Switch />
        </Form.Item>
      </Form>
    </div>
  );
};
