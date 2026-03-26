import type { FormInstance, Rule, RuleObject } from 'antd/es/form';
import { checkValueIsEmpty } from '../../utils/helperFunction';

export const regexTest = (regex?: RegExp, value?: string) => {
  if (!regex || !value) return false;

  const result = regex.test(value);
  regex.lastIndex = 0;
  return result;
};

export const fieldRequired: Rule[] = [
  {
    message: "Trường bắt buộc",
    required: true,
    validator: (_, value) => {
      return checkValueIsEmpty(value) ? Promise.reject(new Error('Trường bắt buộc')) : Promise.resolve();
    },
  },
];

export const emailValidation: Rule[] = [
  {
    pattern: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
    message: "Email không hợp lệ",
  },
];

export const passwordValidation: Rule[] = [
  {
    min: 8,
    message: "Mật khẩu phải có ít nhất 8 ký tự",
  },
];

export const confirmPasswordValidation = (
  getFieldValue: FormInstance['getFieldValue'],
): Rule[] => [
  {
    validator(_: RuleObject, value: string) {
      if (!value || value === getFieldValue('password')) {
        return Promise.resolve();
      }
      return Promise.reject(new Error('Mật khẩu xác nhận không khớp'));
    },
  },
];
