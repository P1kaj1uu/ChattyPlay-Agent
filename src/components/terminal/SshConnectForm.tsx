import { useState } from "react";
import {
  Button,
  ConfigProvider,
  Form,
  Input,
  InputNumber,
  Segmented,
  theme,
} from "antd";
import { useTranslation } from "react-i18next";
import { ArrowUpRight, TerminalSquare } from "./icons";
import type { SshCredentials } from "./sshTypes";

export default function SshConnectForm({
  onConnect,
}: {
  onConnect: (credentials: SshCredentials) => void;
}) {
  const { t } = useTranslation();
  const [auth, setAuth] = useState("password");
  const [form] = Form.useForm<SshCredentials>();
  const required = (name: string) => ({
    required: true,
    message: t("terminal.sshFieldRequired", { field: name }),
  });
  return (
    <ConfigProvider
      theme={{
        algorithm: theme.darkAlgorithm,
        token: {
          colorPrimary: "#b5cea0",
          colorBgContainer: "#22262d",
          colorText: "#e5e8ee",
          colorTextPlaceholder: "#737d8b",
          colorBorder: "#424a56",
          borderRadius: 8,
          controlHeight: 40,
          fontSize: 13,
        },
      }}
    >
      <div className="ssh-connect">
        <div className="ssh-card">
          <header className="ssh-heading">
            <span className="ssh-heading-icon" aria-hidden="true">
              <TerminalSquare size={23} />
            </span>
            <div>
              <div className="ssh-eyebrow">SSH</div>
              <h2>{t("terminal.sshTitle")}</h2>
            </div>
          </header>
          <p className="ssh-intro">{t("terminal.sshFormIntro")}</p>
          <Form
            form={form}
            layout="vertical"
            requiredMark={false}
            initialValues={{ port: 22, auth: "password" }}
            autoComplete="off"
            onFinish={(values) => {
              onConnect(values);
              form.resetFields();
              setAuth("password");
            }}
          >
            <div className="ssh-address-row">
              <Form.Item
                name="host"
                label={t("terminal.sshHost")}
                normalize={(value: string) => value.trim()}
                rules={[
                  required(t("terminal.sshHost")),
                  {
                    pattern: /^[a-zA-Z0-9.:-]{1,253}$/,
                    message: t("terminal.sshHostInvalid"),
                  },
                ]}
              >
                <Input
                  placeholder="server.example.com"
                  spellCheck={false}
                  autoCapitalize="none"
                />
              </Form.Item>
              <Form.Item
                name="port"
                label={t("terminal.sshPort")}
                rules={[required(t("terminal.sshPort"))]}
              >
                <InputNumber
                  min={1}
                  max={65535}
                  precision={0}
                  controls={false}
                />
              </Form.Item>
            </div>
            <Form.Item
              name="username"
              label={t("terminal.sshUsername")}
              rules={[
                required(t("terminal.sshUsername")),
                { max: 128, message: t("terminal.sshInvalid") },
              ]}
            >
              <Input
                placeholder={t("terminal.sshUsernamePlaceholder")}
                autoComplete="off"
                spellCheck={false}
                autoCapitalize="none"
              />
            </Form.Item>
            <Form.Item name="auth" label={t("terminal.sshAuth")}>
              <Segmented
                block
                onChange={(value) => setAuth(String(value))}
                options={[
                  { value: "password", label: t("terminal.sshPassword") },
                  { value: "privateKey", label: t("terminal.sshPrivateKey") },
                ]}
              />
            </Form.Item>
            {auth === "password" ? (
              <Form.Item
                name="password"
                label={t("terminal.sshPassword")}
                preserve={false}
                rules={[required(t("terminal.sshPassword"))]}
              >
                <Input.Password
                  placeholder={t("terminal.sshPasswordPlaceholder")}
                  autoComplete="new-password"
                />
              </Form.Item>
            ) : (
              <>
                <Form.Item
                  name="privateKey"
                  label={t("terminal.sshPrivateKey")}
                  preserve={false}
                  rules={[
                    required(t("terminal.sshPrivateKey")),
                    { max: 32768, message: t("terminal.sshInvalid") },
                  ]}
                >
                  <Input.TextArea
                    className="ssh-key-input"
                    autoSize={{ minRows: 4, maxRows: 8 }}
                    placeholder="-----BEGIN OPENSSH PRIVATE KEY-----"
                    autoComplete="off"
                    spellCheck={false}
                  />
                </Form.Item>
                <Form.Item
                  name="passphrase"
                  label={t("terminal.sshPassphrase")}
                  preserve={false}
                >
                  <Input.Password autoComplete="new-password" />
                </Form.Item>
              </>
            )}
            <Button
              className="ssh-submit"
              type="primary"
              htmlType="submit"
              block
            >
              <span>{t("terminal.sshConnect")}</span>
              <ArrowUpRight size={16} />
            </Button>
            <p className="ssh-privacy">{t("terminal.sshCredentialsNote")}</p>
          </Form>
        </div>
      </div>
    </ConfigProvider>
  );
}
