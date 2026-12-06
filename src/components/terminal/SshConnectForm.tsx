import { useState } from 'react';
import { Button, Form, Input, InputNumber, Select } from 'antd';
import { useTranslation } from 'react-i18next';
import type { SshCredentials } from './sshTypes';

export default function SshConnectForm({ onConnect }: { onConnect: (credentials: SshCredentials) => void }) {
  const { t } = useTranslation();
  const [auth, setAuth] = useState('password');
  const [form] = Form.useForm<SshCredentials>();
  return <div style={{ padding: 24, overflow: 'auto', flex: 1, background: '#fff', color: '#252923', borderRadius: 8 }}>
    <h2>{t('terminal.sshTitle')}</h2>
    <p>{t('terminal.sshDescription')}</p>
    <Form form={form} layout="vertical" initialValues={{ port: 22, auth: 'password' }} autoComplete="off" onFinish={values => { onConnect(values); form.resetFields(); }}>
      <Form.Item name="host" label={t('terminal.sshHost')} rules={[{ required: true, pattern: /^[a-zA-Z0-9.:-]+$/ }]}><Input placeholder="server.example.com" /></Form.Item>
      <Form.Item name="port" label={t('terminal.sshPort')} rules={[{ required: true }]}><InputNumber min={1} max={65535} precision={0} /></Form.Item>
      <Form.Item name="username" label={t('terminal.sshUsername')} rules={[{ required: true, max: 128 }]}><Input autoComplete="off" /></Form.Item>
      <Form.Item name="auth" label={t('terminal.sshAuth')}><Select onChange={setAuth} options={[{ value: 'password', label: t('terminal.sshPassword') }, { value: 'privateKey', label: t('terminal.sshPrivateKey') }]} /></Form.Item>
      {auth === 'password' ? <Form.Item name="password" label={t('terminal.sshPassword')} preserve={false} rules={[{ required: true }]}><Input.Password autoComplete="new-password" /></Form.Item> : <>
        <Form.Item name="privateKey" label={t('terminal.sshPrivateKey')} preserve={false} rules={[{ required: true, max: 32768 }]}><Input.TextArea rows={5} autoComplete="off" /></Form.Item>
        <Form.Item name="passphrase" label={t('terminal.sshPassphrase')} preserve={false}><Input.Password autoComplete="new-password" /></Form.Item>
      </>}
      <Button type="primary" htmlType="submit">{t('terminal.sshConnect')}</Button>
    </Form>
  </div>;
}
