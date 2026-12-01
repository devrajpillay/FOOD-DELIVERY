import { useRef, useState } from "react";
import Webcam from "react-webcam";
import "./NutritionScanner.css";

const videoConstraints = { facingMode: "environment" };

function dataUrlToFile(dataUrl) {
  const [header, base64] = dataUrl.split(",");
  const type = /data:(.*?);base64/.exec(header)?.[1] || "image/jpeg";
  const bytes = Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
  return new File([bytes], "meal.jpg", { type });
}

export function CameraCapture({ onCapture, disabled }) {
  const webcam = useRef(null);
  const [image, setImage] = useState("");
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  function capture() {
    const screenshot = webcam.current?.getScreenshot();
    if (!screenshot) {
      setError("The camera image isn’t ready. Try again in a moment.");
      return;
    }
    setError("");
    setReady(false);
    setImage(screenshot);
    onCapture(dataUrlToFile(screenshot));
  }

  return (
    <div className="nutrition-scanner-section">
      <h2 className="section-title">Scan with camera</h2>
      <div className="camera-container">
        {image ? <img src={image} alt="Captured meal" className="captured-image" /> :
          <Webcam audio={false} ref={webcam} screenshotFormat="image/jpeg" videoConstraints={videoConstraints}
            onLoadedData={() => { setReady(true); setError(""); }}
            onUserMediaError={() => { setReady(false); setError("Camera unavailable. Check browser permissions or upload an image."); }}
            style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "8px" }} />}
      </div>
      {error && <p className="notice" role="alert">{error}</p>}
      <div className="button-group">
        {image ? <button type="button" className="action-button retake-button" onClick={() => { setImage(""); onCapture(null); }} disabled={disabled}>
          Retake photo
        </button> : <button type="button" className="action-button capture-button" disabled={!ready || disabled} onClick={capture}>
          Capture meal photo
        </button>}
      </div>
    </div>
  );
}
