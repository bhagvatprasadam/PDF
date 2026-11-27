import './globals.css';
import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';
import QueryProvider from '../context/QueryProvider';
import Navbar from '../components/Navbar';
import GoogleAdsense from '../components/GoogleAdsense';

export const viewport = {
  width: 'device-width',
  initialScale: 1
};

export const metadata = {
  title: 'iLoveIMG & PDF - Free Image and PDF Editor Online',
  description: 'Resize, crop, compress, convert, rotate, and watermark images. Plus merge, split, compress, crop, and convert PDF documents in seconds.',
  other: {
    'google-adsense-account': 'ca-pub-1563528509501419',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased min-h-screen flex flex-col bg-black">
        <GoogleAdsense />

        <QueryProvider>
          <AuthProvider>
            <ToastProvider>
              <Navbar />
              <main className="flex-grow z-10 relative">
                {children}
              </main>
              <footer className="z-10 border-t border-white/5 bg-black/20 py-8 text-center text-sm text-muted-foreground">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <p>&copy; {new Date().getFullYear()} iLoveIMG & PDF. All rights reserved. Secure queue processing.</p>
                  <div className="flex gap-4">
                    <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
                    <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
                  </div>
                </div>
              </footer>
            </ToastProvider>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
