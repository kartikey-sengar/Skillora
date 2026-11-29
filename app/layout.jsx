import { Toaster } from 'react-hot-toast';
import { SessionProvider } from '@/components/providers/SessionProvider';
import './globals.css';

export const metadata = {
  title: 'SKILLORA – Learn. Earn. Grow.',
  description: 'Student Earning, Freelancing and Venture Tracking Platform with Opportunity Bid Desk',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Inter:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <SessionProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#111D18',
                color: '#F1F7F3',
                border: '1px solid #24362D',
                borderRadius: '10px',
                fontSize: '14px',
              },
              success: {
                iconTheme: {
                  primary: '#00E59B',
                  secondary: '#111D18',
                },
              },
              error: {
                iconTheme: {
                  primary: '#F16F78',
                  secondary: '#111D18',
                },
              },
              duration: 4000,
            }}
          />
        </SessionProvider>
      </body>
    </html>
  );
}
