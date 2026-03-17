import  { useRef, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import PropTypes from 'prop-types'; // <--- 1. NEW IMPORT ADDED HERE
import './NutritionScanner.css'; 

// Configuration to prioritize the environment (back) camera on mobile devices
const videoConstraints = {
    facingMode: 'environment' 
};

/**
 * Renders the camera interface, captures the photo, and passes the 
 * Base64 image data up to the parent component to begin AI analysis.
 */
// NOTE: I am using the name 'NutritionScannerSection' as seen in your screenshot.
export function NutritionScannerSection({ onAnalyze }) {
    const webcamRef = useRef(null);
    const [imageSrc, setImageSrc] = useState(null); 

    const capture = useCallback(() => {
        const imageURL = webcamRef.current.getScreenshot();
        setImageSrc(imageURL); 
        
        // Remove the prefix to get the raw Base64 string
        const rawBase64String = imageURL.replace(/^data:image\/\w+;base64,/, ""); 
        
        // Trigger the analysis (the API call logic in the parent component)
        onAnalyze(rawBase64String); 
    }, [onAnalyze]);

    const handleRetake = () => {
        setImageSrc(null); // Clear the image preview
        onAnalyze(null);  // Reset the analysis state in the parent
    };

    return (
        <div className="nutrition-scanner-section">
            <h2 className="section-title">Scan Your Meal</h2>
            
            <div className="camera-container">
                {/* Show live stream before capture */}
                {!imageSrc && (
                    <Webcam
                        audio={false}
                        ref={webcamRef}
                        screenshotFormat="image/jpeg"
                        videoConstraints={videoConstraints}
                        width={400} 
                        height={400} 
                    />
                )}
                
                {/* Show captured image preview */}
                {imageSrc && (
                    <img 
                        src={imageSrc} 
                        alt="Captured Food" 
                        className="captured-image"
                    />
                )}
            </div>

            <div className="button-group">
                <button 
                    onClick={capture} 
                    disabled={!!imageSrc}
                    className="action-button capture-button"
                >
                    Capture Food Photo
                </button>
                
                {imageSrc && (
                    <button 
                        onClick={handleRetake} 
                        className="action-button retake-button"
                    >
                        Retake Photo
                    </button>
                )}
            </div>
            
            <p className="note">Note: Camera access requires HTTPS or localhost.</p>
        </div>
    );
}

// 2. THE FIX: Define the expected type for the 'onAnalyze' prop
NutritionScannerSection.propTypes = {
    onAnalyze: PropTypes.func.isRequired,
};

// If you renamed the function to NutritionScanner as you mentioned, 
// you would use: NutritionScanner.propTypes = {... }