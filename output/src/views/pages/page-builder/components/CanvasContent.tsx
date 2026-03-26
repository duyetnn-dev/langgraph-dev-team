import { Element, Frame, useEditor } from "@craftjs/core";
import { useAppSelector } from "@store/hooks";
import { useEffect } from "react";

const CANVAS_WIDTHS: Record<string, number> = {
  desktop: 1280,
  tablet: 768,
  mobile: 375
};

export function CanvasContent() {
  const { canvasWidth, previewMode, savedJson } = useAppSelector(s => s.builder);
  const pixelWidth = CANVAS_WIDTHS[canvasWidth] ?? 1280;

  const { actions } = useEditor();

  useEffect(() => {
    if (savedJson) {
      actions.deserialize(savedJson);
    }
  }, [actions, savedJson]);


  return (
    <main
      style={{
        flex: 1,
        overflowY: "auto",
        backgroundColor: "#0d1117",
        display: "flex",
        justifyContent: "center",
        padding: "24px 0 48px"
      }}
    >
      <div
        style={{
          width: pixelWidth,
          maxWidth: "100%",
          background: "#ffffff",
          boxShadow: "0 4px 40px rgba(0,0,0,0.4)",
          borderRadius: 4,
          overflow: "hidden",
          transition: "width 0.3s ease",
          minHeight: 600,
          pointerEvents: previewMode ? "none" : undefined
        }}
      >
        <Frame>
          <Element is="div" canvas className="min-h-full bg-white p-4" />
        </Frame>
      </div>
    </main>
  );
}
