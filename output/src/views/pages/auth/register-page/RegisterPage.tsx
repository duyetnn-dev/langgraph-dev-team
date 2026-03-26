import type { RegisterFormValues } from "@/types/globalType";
import { BaseInput } from "@components/ui";
import { isFormSubmitDisabled } from "@hooks/useFormSubmitDisabled";
import {
  emailValidation,
  fieldRequired,
  passwordValidation
} from "@libs/antd/antdValidate";
import { useRegisterMutation } from "@store/services/authService";
import {
  normalizeNoSpace,
  normalizeTextTyping,
  trimOnBlur
} from "@utils/helperFunction";
import { Button, Card, Form, message, Typography } from "antd";
import { useEffect } from "react";
import { useNavigate } from "react-router";

const { Title, Text } = Typography;

export default function RegisterPage() {
  const [form] = Form.useForm<RegisterFormValues>();
  const navigate = useNavigate();
  const [register, { isLoading }] = useRegisterMutation();

  useEffect(() => {
    document.title = "Đăng ký";
  }, []);

  const handleSubmit = async (values: RegisterFormValues) => {
    try {
      await register(values).unwrap();

      message.success("Đăng ký thành công! Vui lòng đăng nhập.");
      void navigate("/");
    } catch {
      message.error("Đăng ký thất bại. Vui lòng thử lại.");
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <Card className="w-full max-w-md shadow-md">
        <div className="mb-6 text-center">
          <Title level={3} className="mb-1!">
            Tạo tài khoản
          </Title>
          <Text type="secondary">Điền thông tin để đăng ký</Text>
        </div>

        <Form
          form={form}
          layout="vertical"
          onFinish={values => void handleSubmit(values)}
          autoComplete="off"
        >
          {/* Full Name */}
          <Form.Item
            name="fullName"
            label="Họ và tên"
            rules={fieldRequired}
            normalize={normalizeTextTyping}
          >
            <BaseInput
              placeholder="Nhập họ và tên"
              onBlur={trimOnBlur(form, "fullName")}
            />
          </Form.Item>

          {/* Email */}
          <Form.Item
            name="email"
            label="Email"
            rules={[...fieldRequired, ...emailValidation]}
            normalize={normalizeNoSpace}
          >
            <BaseInput placeholder="Nhập địa chỉ email" />
          </Form.Item>

          {/* Password */}
          <Form.Item
            name="password"
            label="Mật khẩu"
            rules={[...fieldRequired, ...passwordValidation]}
            normalize={normalizeNoSpace}
          >
            <BaseInput.Password placeholder="Nhập mật khẩu" />
          </Form.Item>

          {/* Confirm Password */}
          <Form.Item
            name="_confirmPassword"
            label="Xác nhận mật khẩu"
            dependencies={["password"]}
            rules={[
              ...fieldRequired,
              {
                validator(_, value) {
                  if (!value || value === form.getFieldValue("password")) {
                    return Promise.resolve();
                  }
                  return Promise.reject(
                    new Error("Mật khẩu xác nhận không khớp")
                  );
                }
              }
            ]}
            normalize={normalizeNoSpace}
          >
            <BaseInput.Password placeholder="Nhập lại mật khẩu" />
          </Form.Item>

          {/* Submit */}
          <Form.Item shouldUpdate className="mb-0 mt-2">
            {() => (
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                loading={isLoading}
                disabled={isFormSubmitDisabled(form, [
                  "fullName",
                  "email",
                  "password",
                  "_confirmPassword"
                ])}
                className="w-full"
              >
                Đăng ký
              </Button>
            )}
          </Form.Item>
        </Form>
      </Card>
    </main>
  );
}
