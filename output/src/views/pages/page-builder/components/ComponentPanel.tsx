import {
  AppstoreOutlined,
  ColumnWidthOutlined,
  DragOutlined,
  MenuOutlined
} from "@ant-design/icons";
import BaseButton from "@components/ui/button/BaseButton";
import BaseColumn from "@components/ui/column/BaseColumn";
import Menu from "@components/ui/menu/Menu";
import BaseUploadImages from "@components/ui/upload/BaseUploadImages";
import { useEditor } from "@craftjs/core";
import { Tooltip, Typography } from "antd";
import { createElement } from "react";
import BaseContainer from "../user-components/BaseContainer";

const { Title, Text } = Typography;

interface PaletteGroup {
  label: string;
  items: PaletteItem[];
}

interface PaletteItem {
  label: string;
  icon: React.ReactNode;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  component: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  defaultProps?: Record<string, any>;
}

const groups: PaletteGroup[] = [
  {
    label: "Layout",
    items: [
      {
        label: "Container",
        icon: <ColumnWidthOutlined />,
        component: BaseContainer
      },
      {
        label: "Column",
        icon: <AppstoreOutlined />,
        component: BaseColumn
      },
      {
        label: "Menu",
        icon: <MenuOutlined />,
        component: Menu
      },
      {
        label: "Hình ảnh",
        icon: <MenuOutlined />,
        component: BaseUploadImages
      }
    ]
  },
  {
    label: "Content",
    items: [
      {
        label: "Button",
        icon: <DragOutlined />,
        component: BaseButton
      }
    ]
  }
];

export function ComponentPanel() {
  const { connectors } = useEditor();

  return (
    <aside className="flex h-full w-55 shrink-0 flex-col overflow-y-auto border-r border-[#2d2d4e] bg-[#16213e]">
      <div className="border-b border-[#2d2d4e] px-3.5 py-3">
        <Title level={5} className="m-0! text-[13px] text-[#e8e8f0]">
          Elements
        </Title>
      </div>

      {groups.map(group => (
        <div key={group.label}>
          <div className="px-3.5 pt-2 pb-1 text-[11px] font-semibold tracking-[0.08em] uppercase text-[#6b7bbf]">
            {group.label}
          </div>
          <div className="grid grid-cols-2 gap-1.5 px-3.5 pt-1 pb-2">
            {group.items.map(item => (
              <Tooltip
                title={`Drag to add ${item.label}`}
                key={item.label}
                placement="right"
              >
                <div
                  ref={ref => {
                    if (ref) {
                      connectors.create(ref, createElement(item.component));
                    }
                  }}
                  className="group flex cursor-grab select-none flex-col items-center gap-1.5 rounded-md border border-[#2d3a5e] bg-[#1e2a4a] px-1.5 py-2.5 transition-colors duration-150 hover:border-[#6366f1] hover:bg-[#253459]"
                >
                  <span className="text-[20px] text-[#a0b0e0]">
                    {item.icon}
                  </span>
                  <Text className="text-center text-[11px] leading-[1.3] text-white!">
                    {item.label}
                  </Text>
                </div>
              </Tooltip>
            ))}
          </div>
        </div>
      ))}
    </aside>
  );
}
