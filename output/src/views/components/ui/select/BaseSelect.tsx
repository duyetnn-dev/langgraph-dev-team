import { Select, type SelectProps } from "antd";

function BaseSelect<ValueType = unknown>(props: SelectProps<ValueType>) {
  return <Select<ValueType> {...props} />;
}

export { BaseSelect };
