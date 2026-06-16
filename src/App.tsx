import { useState } from 'react';
import { ConfigProvider, Layout, Tabs, Button, theme } from 'antd';
import { ReloadOutlined, LogoutOutlined } from '@ant-design/icons';
import { TEAMS, type TeamKey } from './config';
import TeamDashboard from './components/TeamDashboard';
import Login from './components/Login';
import logoCapsula from './assets/logo-la-capsula.png';
import './App.css';

const { Header, Content } = Layout;

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState<TeamKey>('tsana');
  const [refreshKey, setRefreshKey] = useState(0);

  if (!loggedIn) {
    return (
      <ConfigProvider theme={{ token: { colorPrimary: '#7c3aed', borderRadius: 8 } }}>
        <Login onLogin={() => setLoggedIn(true)} />
      </ConfigProvider>
    );
  }

  const tabs = (Object.keys(TEAMS) as TeamKey[]).map((key) => ({
    key,
    label: TEAMS[key].name,
    children: (
      <TeamDashboard
        key={`${key}-${refreshKey}`}
        sheetId={TEAMS[key].sheetId}
        gid={TEAMS[key].gid}
        teamName={TEAMS[key].name}
        color={TEAMS[key].color}
      />
    ),
  }));

  const activeColor = TEAMS[activeTab].color;

  return (
    <ConfigProvider
      theme={{
        algorithm: theme.defaultAlgorithm,
        token: {
          colorPrimary: activeColor,
          borderRadius: 8,
          fontFamily: "'Inter', -apple-system, sans-serif",
        },
      }}
    >
      <Layout style={{ minHeight: '100vh', background: '#f5f5f7' }}>
        <Header
          style={{
            background: '#ffffff',
            padding: '0 16px',
            height: 56,
            lineHeight: '56px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'sticky',
            top: 0,
            zIndex: 100,
            borderBottom: '1px solid #e8e8e8',
            boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <img src={logoCapsula} alt="La Cápsula" style={{ height: 28, display: 'block' }} />
            <div style={{ width: 1, height: 20, background: '#e0e0e0' }} />
            <span style={{ color: '#555', fontSize: 13, fontWeight: 500 }}>Dashboard La Cápsula</span>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <Button
              icon={<ReloadOutlined />}
              size="small"
              onClick={() => setRefreshKey((k) => k + 1)}
              style={{ borderColor: '#e0e0e0', color: '#555', background: 'transparent' }}
            />
            <Button
              icon={<LogoutOutlined />}
              size="small"
              onClick={() => setLoggedIn(false)}
              style={{ borderColor: '#e0e0e0', color: '#555', background: 'transparent' }}
            />
          </div>
        </Header>

        <Content style={{ padding: '12px 12px 80px', maxWidth: 1200, margin: '0 auto', width: '100%' }}>
          <Tabs
            activeKey={activeTab}
            onChange={(k) => setActiveTab(k as TeamKey)}
            items={tabs}
            size="middle"
            style={{ background: '#fff', padding: '16px 12px', borderRadius: 12, boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}
          />
        </Content>
      </Layout>
    </ConfigProvider>
  );
}
