import './globals.css';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '@/context/AuthContext';

export const metadata = {
  title: 'Nexus — Social',
  description: 'Connect, share, and discover with Nexus.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#1c1c26',
                color: '#f0f0f8',
                border: '1px solid #2a2a3a',
                borderRadius: '12px',
                fontFamily: 'DM Sans, sans-serif',
                fontSize: '14px',
              },
              success: { iconTheme: { primary: '#22c55e', secondary: '#0f0f13' } },
              error:   { iconTheme: { primary: '#ef4444', secondary: '#0f0f13' } },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
