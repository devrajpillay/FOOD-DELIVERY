import { useRef, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import './NutritionScanner.css';

const videoConstraints = { facingMode: 'environment' };

function dataUrlToFile(dataUrl, filename) {
  const [header, base64] = dataUrl.split(',');
  const match = /data:(.*?);base64/.exec(header);
  const mime = match?.[1] || 'image/jpeg';
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
  return new File([bytes], filename, { type: mime });
}

export function CameraCapture({ onCapture, disabled }) {
  const webcamRef = useRef(null);
  const [imageSrc, setImageSrc] = useState(null);

  const capture = useCallback(() => {
    const imageURL = webcamRef.current.getScreenshot();
    setImageSrc(imageURL);
    const file = dataUrlToFile(imageURL, `capture-${Date.now()}.jpg`);
    onCapture(file);
  }, [onCapture]);

  return (
    <div className="nutrition-scanner-section">
      <h2 className="section-title">Scan with camera</h2>
      <div className="camera-container">
        {!imageSrc && (
          <Webcam
            audio={false}
            ref={webcamRef}
            screenshotFormat="image/jpeg"
            videoConstraints={videoConstraints}
            width={400}
            height={400}
            style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }}
          />
        )}
        {imageSrc && (
          <img src={imageSrc} alt="Captured Food" className="captured-image" />
        )}
      </div>
      <div className="button-group">
        <button
          type="button"
          onClick={capture}
          disabled={!!imageSrc || !!disabled}
          className="action-button capture-button"
        >
          Capture Food Photo
        </button>
        {imageSrc && (
          <button
            type="button"
            onClick={() => { setImageSrc(null); onCapture(null); }}
            disabled={!!disabled}
            className="action-button retake-button"
          >
            Retake
          </button>
        )}
      </div>
      <p className="note">Camera access requires HTTPS or localhost.</p>
    </div>
  );
}