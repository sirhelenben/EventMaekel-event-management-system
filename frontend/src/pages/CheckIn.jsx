import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Html5Qrcode } from 'html5-qrcode';
import { checkInBooking } from '../api/organizer';

function CheckIn() {
  const { id } = useParams();
  const [manualCode, setManualCode] = useState('');
  const [result, setResult] = useState(null); // { valid, message, customerName, ticketQuantity }
  const [scannerActive, setScannerActive] = useState(false);
  const scannerRef = useRef(null);

  const handleCheck = async (bookingNumber) => {
    try {
      const data = await checkInBooking(id, bookingNumber);
      setResult({ ...data, success: true });
    } catch (err) {
      setResult({ ...err.response?.data, success: false, message: err.response?.data?.message || 'Check-in failed' });
    }
  };

  const startScanner = async () => {
    setResult(null);
    setScannerActive(true);
    const scanner = new Html5Qrcode('qr-reader');
    scannerRef.current = scanner;
    try {
      await scanner.start(
        { facingMode: 'environment' }, // use the back camera on phones
        { fps: 10, qrbox: 220 },
        async (decodedText) => {
          await scanner.stop(); // stop scanning the instant we get a hit
          setScannerActive(false);
          handleCheck(decodedText);
        }
      );
    } catch (err) {
      setResult({ success: false, message: 'Camera access failed — try manual entry instead.' });
      setScannerActive(false);
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current) {
      try { await scannerRef.current.stop(); } catch (e) {}
    }
    setScannerActive(false);
  };

  useEffect(() => {
    return () => { stopScanner(); }; // clean up the camera if the user navigates away mid-scan
  }, []);

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    handleCheck(manualCode.trim());
  };

  return (
    <div className="min-h-screen bg-paper dark:bg-ink px-4 py-10 max-w-md mx-auto">
      <Link to={`/my-events/${id}`} className="text-violet text-sm font-medium">← Back to event</Link>
      <h1 className="font-display text-2xl text-ink dark:text-paper mt-2 mb-6">Check in attendees</h1>

      {!scannerActive ? (
        <button
          onClick={startScanner}
          className="w-full bg-violet text-white text-base font-medium py-3.5 rounded-lg mb-4"
        >
          📷 Scan QR code
        </button>
      ) : (
        <button
          onClick={stopScanner}
          className="w-full bg-gray-200 dark:bg-[#211F2D] text-ink dark:text-paper text-base font-medium py-3.5 rounded-lg mb-4"
        >
          Stop scanning
        </button>
      )}

      <div id="qr-reader" className="mb-4 rounded-lg overflow-hidden" />

      <form onSubmit={handleManualSubmit} className="flex gap-2 mb-6">
        <input
          type="text"
          value={manualCode}
          onChange={(e) => setManualCode(e.target.value)}
          placeholder="Or type booking number"
          className="flex-1 border border-gray-200 dark:border-gray-700 dark:bg-[#16141F] dark:text-paper rounded-lg px-4 py-3 text-base font-mono"
        />
        <button type="submit" className="bg-ink dark:bg-[#0D0C14] text-white text-base font-medium px-5 py-3 rounded-lg">
          Check
        </button>
      </form>

      {result && (
        <div
          className={`rounded-xl p-5 text-center ${
            result.success && result.valid
              ? 'bg-green-50 dark:bg-green-950'
              : 'bg-red-50 dark:bg-red-950'
          }`}
        >
          {result.success && result.valid ? (
            <>
              <p className="text-3xl mb-2">✅</p>
              <p className="font-medium text-lg text-green-700 dark:text-green-400">{result.customerName}</p>
              <p className="text-green-600 dark:text-green-500 text-sm mt-1">{result.ticketQuantity} ticket(s) · Checked in</p>
            </>
          ) : (
            <>
              <p className="text-3xl mb-2">❌</p>
              <p className="font-medium text-base text-red-600 dark:text-red-400">{result.message}</p>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default CheckIn;