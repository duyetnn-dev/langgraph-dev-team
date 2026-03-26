import { Element, useNode } from "@craftjs/core";
import { Col, Row } from "antd";
import React from "react";
import {
  BaseColumnSettings,
  type BaseColumnCraftProps,
  type BreakpointColumns
} from "./BaseColumnSettings";

const defaultBreakpoints: BreakpointColumns = {
  xs: 1,
  sm: 1,
  md: 2,
  lg: 2,
  xl: 2,
  xxl: 2,
  xxxl: 2
};

const defaultProps: BaseColumnCraftProps = {
  columns: 2,
  breakpoints: defaultBreakpoints,
  gutter: 16,
  minHeight: 80,
  padding: 8,
  backgroundColor: "transparent"
};

function bpFlex(n: number): string {
  return `${String(100 / n)}%`;
}

export default function BaseColumn({
  columns,
  breakpoints,
  gutter,
  minHeight,
  padding,
  backgroundColor
}: BaseColumnCraftProps) {
  const {
    connectors: { connect, drag }
  } = useNode();

  const handleRef = React.useCallback(
    (ref: HTMLDivElement | null) => {
      if (ref) connect(drag(ref));
    },
    [connect, drag]
  );

  const containerStyle = React.useMemo<React.CSSProperties>(
    () => ({
      padding,
      backgroundColor,
      minHeight,
      width: "100%"
    }),
    [padding, backgroundColor, minHeight]
  );

  const colResponsive = React.useMemo(
    () => ({
      xs: { flex: bpFlex(breakpoints.xs) },
      sm: { flex: bpFlex(breakpoints.sm) },
      md: { flex: bpFlex(breakpoints.md) },
      lg: { flex: bpFlex(breakpoints.lg) },
      xl: { flex: bpFlex(breakpoints.xl) },
      xxl: { flex: bpFlex(breakpoints.xxl) },
      xxxl: { flex: bpFlex(breakpoints.xxxl) }
    }),
    [breakpoints]
  );

  console.log("colResponsive", colResponsive);

  const columnElements = React.useMemo(
    () =>
      Array.from({ length: columns }, (_, i) => (
        <Col key={String(i)} {...colResponsive}>
          <Element
            id={`column-${String(i)}`}
            is="div"
            canvas
            className="min-h-full rounded border border-dashed border-gray-300 p-2"
            style={{ minHeight }}
          />
        </Col>
      )),
    [columns, colResponsive, minHeight]
  );

  return (
    <div ref={handleRef} style={containerStyle}>
      <Row gutter={[gutter, gutter]} wrap>
        {columnElements}
      </Row>
    </div>
  );
}

BaseColumn.craft = {
  displayName: "Column Layout",
  props: defaultProps,
  related: {
    settings: BaseColumnSettings
  }
};
