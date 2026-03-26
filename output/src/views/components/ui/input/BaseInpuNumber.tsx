import { InputNumber } from "antd";
import React from "react";

function BaseInputNumber(props: React.ComponentProps<typeof InputNumber>) {
  return <InputNumber {...props} />;
}

export { BaseInputNumber };
