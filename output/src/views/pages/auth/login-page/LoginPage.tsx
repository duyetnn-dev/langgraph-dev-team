import type { LoginPayloadProps } from "@/types/globalType";
import { BaseInput } from "@components/ui";
import { isFormSubmitDisabled } from "@hooks/useFormSubmitDisabled";
import { emailValidation, fieldRequired } from "@libs/antd/antdValidate";
import { useLoginMutation } from "@store/services/authService";
import { normalizeNoSpace } from "@utils/helperFunction";
import { Button, Card, Form, message, Typography } from "antd";
import { useEffect } from "react";
import { useNavigate } from "react-router";

const { Title, Text } = Typography;

export default function LoginPage() {
  const [form] = Form.useForm<LoginPayloadProps>();
  const navigate = useNavigate();
  const [login, { isLoading }] = useLoginMutation();

  useEffect(() => {
    document.title = "Đăng nhập";
  }, []);

  const handleSubmit = async (values: LoginPayloadProps) => {
    try {
      await login({
        ...values,
        userType: 0
      }).unwrap();

      message.success("Đăng nhập thành công!");
      void navigate("/");
    } catch {
      message.error(
        "Đăng nhập thất bại. Vui lòng kiểm tra lại email hoặc mật khẩu."
      );
    }
  };

  useEffect(() => {
    form.setFieldsValue({
      email: "duyetnn.dev@gmail.com",
      password: "Bebu2020@@@"
    });
  }, [form]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <Card className="w-full max-w-md shadow-md">
        <div className="mb-6 text-center">
          <Title level={3} className="mb-1!">
            Đăng nhập
          </Title>
          <Text type="secondary">
            Nhập email và mật khẩu của bạn để tiếp tục
          </Text>
        </div>

        <Form
          form={form}
          layout="vertical"
          onFinish={values => void handleSubmit(values)}
          autoComplete="off"
        >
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
            rules={fieldRequired}
            normalize={normalizeNoSpace}
          >
            <BaseInput.Password placeholder="Nhập mật khẩu" />
          </Form.Item>

          {/* Submit */}
          <Form.Item shouldUpdate className="mb-0 mt-4">
            {() => (
              <Button
                type="primary"
                htmlType="submit"
                size="large"
                loading={isLoading}
                disabled={isFormSubmitDisabled(form, ["email", "password"])}
                className="w-full"
              >
                Đăng nhập
              </Button>
            )}
          </Form.Item>
        </Form>
      </Card>
    </main>
  );
}
