/* eslint-disable @typescript-eslint/no-explicit-any */

import type { FormInstance } from "antd";

export const checkValueIsEmpty = (value: any) => {
  if (
    value === null ||
    value === undefined ||
    (Array.isArray(value) && !value.length) ||
    (typeof value === 'number' && isNaN(value)) ||
    (typeof value === 'string' && !value.trim())
  )
    return true;
  return false;
};

/**
 * Hàm loại bỏ khoảng trắng thừa ở đầu, cuối và thay thế nhiều khoảng trắng liền kề bằng một khoảng trắng.
 * Dùng được cho các sự kiện onBlur, onPressEnter của các component Input của Ant Design.
 *
 * @param value Giá trị cần xử lý
 */
export const normalizeNoSpace = (value: string) =>
  typeof value === 'string'
    ? value.trim().replace(/\s+/g, ' ')
    : value;

export const normalizeTextTyping = (value: string) =>
  typeof value === 'string'
    ? value.replace(/\s{2,}/g, ' ')
    : value;

export const trimOnBlur = (form: FormInstance, field: string) => () => {
  const value = form.getFieldValue(field);

  if (typeof value === 'string') {
    const trimmed = value.trim().replace(/\s+/g, ' ');
    form.setFieldValue(field, trimmed);
  }
};