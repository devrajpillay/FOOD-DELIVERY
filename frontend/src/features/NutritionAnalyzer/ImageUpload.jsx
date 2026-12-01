import { useEffect, useRef, useState } from 'react';
import './ImageUpload.css';

const ACCEPT = 'image/jpeg,image/png,image/webp';

export function ImageUpload({ onCapture, disabled }) {
  const inputRef = useRef(null);
  const [imageSrc, setImageSrc] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => () => { if (imageSrc) URL.revokeObjectURL(imageSrc); }, [imageSrc]);

  const handleFile = (file) => {
    if (!file || disabled) return;
    if (!ACCEPT.split(',').includes(file.type) || file.size > 10 * 1024 * 1024) {
      onCapture(file);
      return;
    }
    setImageSrc(URL.createObjectURL(file));
    onCapture(file);
  };

  const onInputChange = (e) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = '';
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFile(file);
  };

  const onDragOver = (e) => {
    e.preventDefault();
    if (!disabled) setDragActive(true);
  };

  const onDragLeave = () => setDragActive(false);

  const handleRetake = () => {
    setImageSrc(null);
    onCapture(null);
  };

  const triggerInput = () => inputRef.current?.click();

  return (
    <div className="image-upload-section">
      <h2 className="section-title">Upload food image</h2>
      <div
        className={`upload-zone ${dragActive ? 'upload-zone--active' : ''} ${imageSrc ? 'upload-zone--has-image' : ''}`}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onClick={!imageSrc && !disabled ? triggerInput : undefined}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          onChange={onInputChange}
          className="upload-input"
          aria-label="Upload food image"
        />
        {!imageSrc ? (
          <>
            <span className="upload-icon" aria-hidden>↑</span>
            <p className="upload-text">Drop image here or click to browse</p>
            <p className="upload-hint">JPEG, PNG or WebP</p>
          </>
        ) : (
          <img src={imageSrc} alt="Uploaded food" className="upload-preview" />
        )}
      </div>
      <div className="button-group">
        {!imageSrc && (
          <button type="button" className="action-button capture-button" onClick={triggerInput} disabled={!!disabled}>
            Choose from device
          </button>
        )}
        {imageSrc && (
          <button type="button" className="action-button retake-button" onClick={handleRetake} disabled={!!disabled}>
            Choose different image
          </button>
        )}
      </div>
    </div>
  );
}
