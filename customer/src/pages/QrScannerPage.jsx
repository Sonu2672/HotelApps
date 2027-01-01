import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Camera } from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';
import CustomerLayout from '../layouts/CustomerLayout.jsx';
import './QrScannerPage.css';

function QrScannerPage() {
  const navigate = useNavigate();
  const scannerRef = useRef(null);
  const processingRef = useRef(false);

  const [error, setError] = useState('');
  const [scanning, setScanning] = useState(true);

  useEffect(() => {
    const scanner = new Html5Qrcode('qr-reader');
    scannerRef.current = scanner;

    const startScanner = async () => {
      try {
        await scanner.start(
          { facingMode: 'environment' },
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
          },
          async (decodedText) => {
            if (processingRef.current) return;

            processingRef.current = true;
            setScanning(false);

            try {
              await scanner.stop();

              let token = decodedText;

              // If QR contains a URL, extract token from it.
              try {
                const url = new URL(decodedText);

                const pathParts = url.pathname.split('/').filter(Boolean);

                token =
                  url.searchParams.get('token') ||
                  pathParts[pathParts.length - 1] ||
                  decodedText;
              } catch {
                // QR contains token directly.
              }

              const response = await fetch(
                `${import.meta.env.VITE_API_URL}/api/bookings/access/verify`,
                {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                  },
                  credentials: 'include',
                  body: JSON.stringify({
                    token,
                  }),
                }
              );

              const data = await response.json();

              if (!response.ok) {
                throw new Error(
                  data?.message || 'Invalid QR. Please scan the QR provided for your room.'
                );
              }

              // Existing backend should establish guest access.
              navigate('/home', { replace: true });
            } catch (err) {
              processingRef.current = false;
              setScanning(true);
              setError(
                err.message ||
                  'Invalid QR. Please scan the QR provided for your room.'
              );

              try {
                await scanner.start(
                  { facingMode: 'environment' },
                  {
                    fps: 10,
                    qrbox: { width: 250, height: 250 },
                  },
                  async () => {}
                );
              } catch {
                // Scanner restart failed.
              }
            }
          },
          () => {
            // Ignore normal QR scanning misses.
          }
        );
      } catch (err) {
        setScanning(false);
        setError(
          'Camera could not be opened. Please allow camera permission and try again.'
        );
      }
    };

    startScanner();

    return () => {
      if (scannerRef.current) {
        scannerRef.current
          .stop()
          .catch(() => {})
          .finally(() => {
            scannerRef.current?.clear().catch(() => {});
          });
      }
    };
  }, [navigate]);

  return (
    <CustomerLayout variant="dark">
      <section className="qr-scanner-page">
        <button
          type="button"
          className="qr-scanner-page__back"
          onClick={() => navigate('/')}
        >
          <ArrowLeft size={20} />
          Back
        </button>

        <div className="qr-scanner-page__content">
          <Camera size={36} />

          <h1>Scan Menu QR</h1>

          <p>
            Scan the QR code provided for your hotel room to access the menu.
          </p>

          <div id="qr-reader" className="qr-scanner-page__reader" />

          {scanning && !error && (
            <p className="qr-scanner-page__status">
              Point your camera at the room QR code.
            </p>
          )}

          {error && (
            <div className="qr-scanner-page__error">
              {error}
            </div>
          )}
        </div>
      </section>
    </CustomerLayout>
  );
}

export default QrScannerPage;
