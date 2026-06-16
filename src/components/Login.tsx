import { useState, useEffect } from 'react';
import { Button, Form, Input, Typography, Alert, Checkbox } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import logoCapsula from '../assets/logo-la-capsula.png';

const { Title, Text } = Typography;

const CREDENTIALS = { username: 'Tsana', password: 'Tsana26%' };
const STORAGE_KEY = 'lc_dashboard_saved';

interface SavedSession {
  username: string;
  password: string;
  loggedIn: boolean;
}

interface Props {
  onLogin: () => void;
}

export default function Login({ onLogin }: Props) {
  const [form] = Form.useForm();
  const [error, setError] = useState(false);
  const [remember, setRemember] = useState(false);

  // Al montar: leer sesión guardada y loguear automáticamente si existe
  useEffect(() => {
    try {
      const saved: SavedSession = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      if (saved.loggedIn && saved.username && saved.password) {
        form.setFieldsValue({ username: saved.username, password: saved.password });
        setRemember(true);
        onLogin();
      } else if (saved.username) {
        form.setFieldsValue({ username: saved.username, password: saved.password });
        setRemember(true);
      }
    } catch {
      // ignore corrupt storage
    }
  }, []);

  const handleFinish = (values: { username: string; password: string }) => {
    if (values.username === CREDENTIALS.username && values.password === CREDENTIALS.password) {
      if (remember) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...values, loggedIn: true }));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
      onLogin();
    } else {
      setError(true);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#1a1a2e',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
      }}
    >
      <div
        style={{
          background: '#fff',
          borderRadius: 20,
          padding: '40px 28px 36px',
          width: '100%',
          maxWidth: 420,
          boxShadow: '0 24px 64px rgba(0,0,0,0.5)',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
            <img src={logoCapsula} alt="La Cápsula" style={{ height: 38, display: 'block' }} />
          </div>
          <div style={{ width: 40, height: 2, background: '#1560FF', margin: '0 auto 16px' }} />
          <Title level={4} style={{ margin: '0 0 4px', color: '#1a1a2e' }}>
            Dashboard La Cápsula
          </Title>
          <Text type="secondary" style={{ fontSize: 13 }}>Inicia sesión para continuar</Text>
        </div>

        {error && (
          <Alert
            message="Usuario o contraseña incorrectos"
            type="error"
            showIcon
            style={{ marginBottom: 20 }}
            closable
            onClose={() => setError(false)}
          />
        )}

        <Form form={form} layout="vertical" onFinish={handleFinish} requiredMark={false}>
          <Form.Item name="username" label="Usuario" rules={[{ required: true, message: 'Ingresa tu usuario' }]}>
            <Input prefix={<UserOutlined />} placeholder="Usuario" size="large" autoComplete="username" />
          </Form.Item>

          <Form.Item name="password" label="Contraseña" rules={[{ required: true, message: 'Ingresa tu contraseña' }]}>
            <Input.Password prefix={<LockOutlined />} placeholder="Contraseña" size="large" autoComplete="current-password" />
          </Form.Item>

          <Form.Item style={{ marginBottom: 16 }}>
            <Checkbox
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              style={{ color: '#555', fontSize: 13 }}
            >
              Recordarme en este dispositivo
            </Checkbox>
          </Form.Item>

          <Form.Item style={{ marginBottom: 0 }}>
            <Button type="primary" htmlType="submit" size="large" block style={{ background: '#1560FF', borderColor: '#1560FF', height: 48, fontSize: 15 }}>
              Entrar
            </Button>
          </Form.Item>
        </Form>
      </div>
    </div>
  );
}
