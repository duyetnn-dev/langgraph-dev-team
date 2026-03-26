import { Input, type InputProps, type InputRef } from "antd";
import React from "react";

const BaseInputInner = React.forwardRef<InputRef, InputProps>((props, ref) => {
  return <Input ref={ref} size="middle" {...props} />;
});

BaseInputInner.displayName = "BaseInput";

export const BaseInput = Object.assign(BaseInputInner, {
  Password: React.forwardRef<
    InputRef,
    React.ComponentProps<typeof Input.Password>
  >((props, ref) => <Input.Password ref={ref} size="middle" {...props} />)
});

BaseInput.Password.displayName = "BaseInput.Password";
