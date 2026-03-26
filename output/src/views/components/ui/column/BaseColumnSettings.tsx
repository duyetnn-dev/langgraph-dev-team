import { DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import { BaseInput, BaseSelect } from "@components/ui";
import { useNode } from "@craftjs/core";
import { Button, Col, Form, InputNumber, Row, Slider } from "antd";
import React from "react";

export interface BreakpointColumns {
  xs: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
  xxl: number;
  xxxl: number;
}

export interface BaseColumnCraftProps {
  columns: number;
  breakpoints: BreakpointColumns;
  gutter: number;
  minHeight: number;
  padding: number;
  backgroundColor: string;
}

const COLUMN_PRESETS = [
  { value: 1, label: "1 Column" },
  { value: 2, label: "2 Columns" },
  { value: 3, label: "3 Columns" },
  { value: 4, label: "4 Columns" },
  { value: 5, label: "5 Columns" },
  { value: 6, label: "6 Columns" }
];

const BREAKPOINT_ROWS: (keyof BreakpointColumns)[][] = [
  ["xs", "sm", "md", "lg"],
  ["xl", "xxl", "xxxl"]
];

const SettingLabel: React.FC<{ children: React.ReactNode }> = ({
  children
}) => <span className="text-white font-semibold">{children}</span>;

export const BaseColumnSettings: React.FC = () => {
  const [form] = Form.useForm<Omit<BaseColumnCraftProps, "breakpoints">>();

  const {
    actions: { setProp },
    props
  } = useNode(node => ({
    props: node.data.props as BaseColumnCraftProps
  }));

  const handleValuesChange = React.useCallback(
    (changed: Record<string, unknown>) => {
      setProp((p: BaseColumnCraftProps) => {
        if (changed.columns !== undefined) {
          const n = changed.columns as number;
          p.columns = n;
          // Sync desktop breakpoints to the new column count
          p.breakpoints.lg = n;
          p.breakpoints.xl = n;
          p.breakpoints.xxl = n;
          p.breakpoints.xxxl = n;
        } else {
          Object.assign(p, changed);
        }
      });
    },
    [setProp]
  );

  const handleAddColumn = React.useCallback(() => {
    setProp((p: BaseColumnCraftProps) => {
      if (p.columns >= 6) return;
      p.columns += 1;
      p.breakpoints.lg = p.columns;
      p.breakpoints.xl = p.columns;
      p.breakpoints.xxl = p.columns;
      p.breakpoints.xxxl = p.columns;
    });
    form.setFieldValue("columns", props.columns + 1);
  }, [setProp, form, props.columns]);

  const handleRemoveColumn = React.useCallback(() => {
    setProp((p: BaseColumnCraftProps) => {
      if (p.columns <= 1) return;
      p.columns -= 1;
      p.breakpoints.lg = p.columns;
      p.breakpoints.xl = p.columns;
      p.breakpoints.xxl = p.columns;
      p.breakpoints.xxxl = p.columns;
    });
    form.setFieldValue("columns", Math.max(1, props.columns - 1));
  }, [setProp, form, props.columns]);

  const handleBreakpointChange = React.useCallback(
    (bp: keyof BreakpointColumns, value: number) => {
      setProp((p: BaseColumnCraftProps) => {
        p.breakpoints[bp] = value;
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
        {/* Column count */}
        <Form.Item name="columns" label={<SettingLabel>Số cột</SettingLabel>}>
          <BaseSelect options={COLUMN_PRESETS} />
        </Form.Item>

        {/* Add / Remove buttons */}
        <Form.Item label={<SettingLabel>Thao tác cột</SettingLabel>}>
          <Row gutter={8}>
            <Col span={12}>
              <Button
                size="small"
                icon={<PlusOutlined />}
                onClick={handleAddColumn}
                disabled={props.columns >= 6}
                block
              >
                Thêm cột
              </Button>
            </Col>
            <Col span={12}>
              <Button
                size="small"
                icon={<DeleteOutlined />}
                onClick={handleRemoveColumn}
                disabled={props.columns <= 1}
                danger
                block
              >
                Xóa cột
              </Button>
            </Col>
          </Row>
        </Form.Item>

        {/* Gutter */}
        <Form.Item
          name="gutter"
          label={<SettingLabel>Gutter (px)</SettingLabel>}
        >
          <Slider min={0} max={48} />
        </Form.Item>

        {/* Min height & Padding */}
        <Row gutter={12}>
          <Col span={12}>
            <Form.Item
              name="minHeight"
              label={<SettingLabel>Chiều cao tối thiểu</SettingLabel>}
            >
              <InputNumber min={0} max={800} className="w-full" />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item
              name="padding"
              label={<SettingLabel>Padding (px)</SettingLabel>}
            >
              <InputNumber min={0} max={64} className="w-full" />
            </Form.Item>
          </Col>
        </Row>

        {/* Background */}
        <Form.Item
          name="backgroundColor"
          label={<SettingLabel>Màu nền</SettingLabel>}
        >
          <BaseInput type="color" />
        </Form.Item>
      </Form>

      {/* Responsive breakpoints — direct setProp, outside Form */}
      <div className="mt-1 border-t border-gray-600 pt-3">
        <div className="mb-2">
          <SettingLabel>Cột theo breakpoint</SettingLabel>
        </div>

        {BREAKPOINT_ROWS.map((row, rowIdx) => (
          <Row key={rowIdx} gutter={[4, 4]} className="mb-2">
            {row.map(bp => (
              <Col key={bp} span={Math.floor(24 / row.length)}>
                <div className="mb-1 text-center text-[10px] uppercase tracking-wide text-gray-400">
                  {bp}
                </div>
                <InputNumber
                  min={1}
                  max={6}
                  value={props.breakpoints[bp]}
                  size="small"
                  className="w-full"
                  onChange={val => {
                    if (val !== null) handleBreakpointChange(bp, val);
                  }}
                />
              </Col>
            ))}
          </Row>
        ))}
      </div>
    </div>
  );
};
