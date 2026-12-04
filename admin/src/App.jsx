import { ConfigProvider, theme } from 'antd';
import AdminPortal from './pages/AdminPortal.jsx';
import 'antd/dist/reset.css';

export default function App() {
  const publicSiteUrl = import.meta.env.VITE_PUBLIC_SITE_URL || 'https://tamil-kavithai-delta.vercel.app';

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#e07f2e',
          colorInfo: '#e07f2e',
          colorLink: '#d06a24',
          colorBgBase: '#f3f6fa',
          colorText: '#1a2639',
          colorTextSecondary: '#5b6b80',
          fontFamily: "'Noto Sans Tamil', 'Noto Serif Tamil', sans-serif",
          borderRadius: 12,
        },
        algorithm: theme.defaultAlgorithm,
      }}
    >
      <AdminPortal onBackHome={() => { window.location.href = publicSiteUrl; }} />
    </ConfigProvider>
  );
}
