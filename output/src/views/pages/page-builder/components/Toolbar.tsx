import type { CanvasWidth } from "@/store/slices/builderSlice";
import {
  saveJson,
  setCanvasWidth,
  setPreviewMode
} from "@/store/slices/builderSlice";
import {
  DesktopOutlined,
  MobileOutlined,
  RedoOutlined,
  SaveOutlined,
  TabletOutlined,
  UndoOutlined
} from "@ant-design/icons";
import { useEditor } from "@craftjs/core";
import { useAppDispatch, useAppSelector } from "@store/hooks";
import { Button, Space, Switch, Tooltip, Typography } from "antd";

const { Title } = Typography;

export function Toolbar() {
  const dispatch = useAppDispatch();
  const { previewMode, canvasWidth, pageName } = useAppSelector(s => s.builder);
  const { actions, query, canUndo, canRedo } = useEditor((state, q) => ({
    canUndo: q.history.canUndo(),
    canRedo: q.history.canRedo()
  }));

  const handleSave = () => {
    const json = query.serialize();
    dispatch(saveJson(json));
  };

  const widthOptions: {
    key: CanvasWidth;
    icon: React.ReactNode;
    label: string;
  }[] = [
    { key: "desktop", icon: <DesktopOutlined />, label: "Desktop (1280px)" },
    { key: "tablet", icon: <TabletOutlined />, label: "Tablet (768px)" },
    { key: "mobile", icon: <MobileOutlined />, label: "Mobile (375px)" }
  ];

  return (
    <div
      className="flex shrink-0 items-center justify-between border-b border-[#2d2d4e] bg-[#1a1a2e] px-4 py-0"
      style={{ height: 56 }}
    >
      {/* Left: page name */}
      <Title
        level={5}
        className="m-0! font-semibold! text-[#e8e8f0]"
        style={{ minWidth: 140 }}
        ellipsis
      >
        {pageName}
      </Title>

      {/* Center: canvas width + undo/redo */}
      <Space>
        <Space.Compact>
          {widthOptions.map(w => (
            <Tooltip title={w.label} key={w.key}>
              <Button
                size="small"
                type={canvasWidth === w.key ? "primary" : "default"}
                icon={w.icon}
                onClick={() => {
                  dispatch(setCanvasWidth(w.key));
                }}
                className={
                  canvasWidth === w.key
                    ? "border-[#6366f1]! bg-[#6366f1]! text-[#e8e8f0]!"
                    : "border-[#3d3d5e]! bg-[#2d2d4e]! text-[#e8e8f0]!"
                }
              />
            </Tooltip>
          ))}
        </Space.Compact>

        <Tooltip title="Undo">
          <Button
            size="small"
            icon={<UndoOutlined />}
            disabled={!canUndo}
            onClick={() => {
              actions.history.undo();
            }}
            className="border-[#3d3d5e]! bg-[#2d2d4e]! text-[#e8e8f0]!"
          />
        </Tooltip>
        <Tooltip title="Redo">
          <Button
            size="small"
            icon={<RedoOutlined />}
            disabled={!canRedo}
            onClick={() => {
              actions.history.redo();
            }}
            className="border-[#3d3d5e]! bg-[#2d2d4e]! text-[#e8e8f0]!"
          />
        </Tooltip>
      </Space>

      {/* Right: preview toggle + save */}
      <Space>
        <span className="text-[13px] text-[#a0a0c0]">Preview</span>
        <Switch
          size="small"
          checked={previewMode}
          onChange={v => {
            dispatch(setPreviewMode(v));
          }}
          className={previewMode ? "bg-[#6366f1]!" : ""}
        />
        <Button
          size="small"
          type="primary"
          icon={<SaveOutlined />}
          onClick={handleSave}
          className="border-[#6366f1]! bg-[#6366f1]!"
        >
          Save
        </Button>
      </Space>
    </div>
  );
}
