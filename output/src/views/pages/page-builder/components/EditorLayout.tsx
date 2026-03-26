import { CanvasContent } from "./CanvasContent";
import { ComponentPanel } from "./ComponentPanel";
import { SettingsPanel } from "./SettingsPanel";
import { Toolbar } from "./Toolbar";

export function EditorLayout() {
  return (
    <div className="flex h-screen w-full flex-col overflow-hidden font-sans">
      <Toolbar />
      <div className="flex flex-1 overflow-hidden">
        <ComponentPanel />
        <CanvasContent />
        <SettingsPanel />
      </div>
    </div>
  );
}
