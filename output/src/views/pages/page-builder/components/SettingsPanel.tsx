/* eslint-disable react-hooks/preserve-manual-memoization */
import { useEditor } from "@craftjs/core";
import { Button } from "antd";
import { createElement, useCallback } from "react";

export function SettingsPanel() {
  const { actions, selected } = useEditor((state, query) => {
    const [currentNodeId] = state.events.selected;
    let selected;

    if (currentNodeId && state.nodes[currentNodeId]) {
      const node = state.nodes[currentNodeId];
      selected = {
        id: currentNodeId,
        name: node.data.name,
        settings: node.related.settings,
        isDeletable: query.node(currentNodeId).isDeletable()
      };
    }

    return {
      selected
    };
  });

  console.log("selected", selected);

  const deleteComponentSelected = useCallback(() => {
    if (selected?.isDeletable) {
      actions.delete(selected.id);
    }
  }, [actions, selected?.id, selected?.isDeletable]);

  return (
    <aside className="w-67.5 shrink-0 border-l border-[#2d2d4e] bg-[#16213e] h-full overflow-y-auto">
      <div className="border-b border-[#2d2d4e]">
        <div className="app-border-b-gray px-3 h-13 text-white uppercase text-[16px] font-semibold app-flex-center">
          Thiết lập nội dung
        </div>

        {selected?.settings && createElement(selected.settings)}

        {selected?.isDeletable ? (
          <div className="text-right p-2">
            <Button
              color="danger"
              variant="solid"
              onClick={deleteComponentSelected}
              size="large"
            >
              Xóa
            </Button>
          </div>
        ) : null}
      </div>
    </aside>
  );
}
