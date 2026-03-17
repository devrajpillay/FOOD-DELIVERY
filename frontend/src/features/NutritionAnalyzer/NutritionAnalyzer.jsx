import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { CameraCapture } from "./CameraCapture";
import { ImageUpload } from "./ImageUpload";
import { AnalysisReport } from "./AnalysisReport";
import "./NutritionAnalyzer.css";
import { analyzeFoodImage } from "../../services/mealAiService";

const TRIAL_STORAGE_KEY = "nutrition_scan_trial_uses";
const MEMBER_STORAGE_KEY = "nutrition_scan_member";
const FREE_TRIAL_LIMIT = 5;
const MEMBERSHIP_PRICE = "₹100 per month";

function getTrialUses() {
  return parseInt(localStorage.getItem(TRIAL_STORAGE_KEY) || "0", 10);
}

function isMember() {
  return localStorage.getItem(MEMBER_STORAGE_KEY) === "true";
}

const TAB_CAMERA = "camera";
const TAB_UPLOAD = "upload";

function NutritionAnalyzer() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam =
    searchParams.get("mode") === TAB_UPLOAD ? TAB_UPLOAD : TAB_CAMERA;
  const [activeTab, setActiveTab] = useState(tabParam);
  const [isLoading, setIsLoading] = useState(false);
  const [analysisData, setAnalysisData] = useState(null);
  const [mealOutput, setMealOutput] = useState(null);
  const [error, setError] = useState(null);
  const [trialUses, setTrialUses] = useState(getTrialUses);
  const [member, setMember] = useState(isMember);

  useEffect(() => {
    setTrialUses(getTrialUses());
    setMember(isMember());
  }, []);

  const setTab = (tab) => {
    setAnalysisData(null);
    setMealOutput(null);
    setError(null);
    setActiveTab(tab);
    setSearchParams({ mode: tab }, { replace: true });
  };

  const round1 = (n) => {
    const num = Number(n);
    if (!Number.isFinite(num)) return null;
    return Math.round(num * 10) / 10;
  };

  const extractOutput = (raw) => {
    // Case 1: n8n returns { output: {...} }
    if (raw && typeof raw === "object" && raw.output) {
      return raw.output.status === "success" ? raw.output : null;
    }

    // Case 2: n8n returns [ { output: {...} } ]
    if (Array.isArray(raw) && raw.length > 0) {
      const first = raw[0];
      if (first?.output?.status === "success") {
        return first.output;
      }
    }

    return null;
  };
  const toNumber = (v) => {
    if (typeof v === "number") return v;
    if (typeof v === "string") {
      const cleaned = v.replace(/[^\d.]/g, "");
      const num = Number(cleaned);
      return Number.isFinite(num) ? num : null;
    }
    return null;
  };

  const handleImageCapture = async (file) => {
    // Clear previous state and show loading indicator
    setAnalysisData(null); // keep existing feature state intact
    setMealOutput(null);
    setError(null);

    // If file is null (from 'Retake' button), just reset and stop
    if (!file) {
      setIsLoading(false);
      return;
    }

    // const currentTrialUses = getTrialUses();
    // if (!isMember() && currentTrialUses >= FREE_TRIAL_LIMIT) {
    //   setError("Free trial limit reached. Subscribe to continue.");
    //   return;
    // }

    setIsLoading(true);

    try {
      const raw = await analyzeFoodImage(file);
      console.log("RAW N8N RESPONSE:", raw);
      const output = extractOutput(raw);
      if (!output) {
        setError("Unable to analyze meal. Please try another image.");
        return;
      }

      // Normalize numbers to 1 decimal for UI
      const normalized = {
        food: output.food.map((f) => ({
          name: f.name,
          quantity: toNumber(f.quantity_g),
          calories: round1(toNumber(f.calories_kcal)),
          protein: round1(toNumber(f.protein_g)),
          carbs: round1(toNumber(f.carbs_g)),
          fat: round1(toNumber(f.fat_g)),
        })),
        total: {
          calories: round1(toNumber(output.total.calories_kcal)),
          protein: round1(toNumber(output.total.protein_g)),
          carbs: round1(toNumber(output.total.carbs_g)),
          fat: round1(toNumber(output.total.fat_g)),
        },
      };

      setMealOutput(normalized);

      // Count this use against trial only after successful analysis
      if (!isMember()) {
        const newCount = getTrialUses() + 1;
        localStorage.setItem(TRIAL_STORAGE_KEY, String(newCount));
        setTrialUses(newCount);
      }
    } catch (err) {
      if (err?.code === "NETWORK_ERROR") {
        setError("Server error. Please try again later.");
      } else if (err?.code === "INVALID_RESPONSE") {
        setError("Unable to analyze meal. Please try another image.");
      } else {
        setError("Server error. Please try again later.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  //   const showPaywall = !member && trialUses >= FREE_TRIAL_LIMIT;

  //   if (showPaywall) {
  //     return (
  //       <div className="nutrition-analyzer">
  //         <h1 className="nutrition-analyzer__title">AI Food Scanner</h1>
  //         <div className="nutrition-analyzer__paywall">
  //           <p>You've used your {FREE_TRIAL_LIMIT} free scans.</p>
  //           <p className="nutrition-analyzer__paywall-cta">
  //             Subscribe for {MEMBERSHIP_PRICE} to continue using the AI scanner.
  //           </p>
  //           <button
  //             type="button"
  //             className="btn-primary"
  //             onClick={() => {
  //               /* Placeholder: integrate payment later */
  //             }}
  //           >
  //             Subscribe — {MEMBERSHIP_PRICE}
  //           </button>
  //         </div>
  //       </div>
  //     );
  //   }

  return (
    <div className="nutrition-analyzer">
      <h1 className="nutrition-analyzer__title">AI Food Scanner</h1>
      <div className="nutrition-analyzer__tabs">
        <button
          type="button"
          className={`nutrition-analyzer__tab ${activeTab === TAB_CAMERA ? "active" : ""}`}
          onClick={() => setTab(TAB_CAMERA)}
        >
          AI Camera
        </button>
        <button
          type="button"
          className={`nutrition-analyzer__tab ${activeTab === TAB_UPLOAD ? "active" : ""}`}
          onClick={() => setTab(TAB_UPLOAD)}
        >
          Upload Image
        </button>
      </div>
      {!member && (
        <p className="nutrition-analyzer__trial">
          Free trial: {FREE_TRIAL_LIMIT - trialUses} of {FREE_TRIAL_LIMIT} scans
          remaining.
        </p>
      )}
      {activeTab === TAB_CAMERA && (
        <CameraCapture onCapture={handleImageCapture} disabled={isLoading} />
      )}
      {activeTab === TAB_UPLOAD && (
        <ImageUpload onCapture={handleImageCapture} disabled={isLoading} />
      )}

      {isLoading && (
        <div className="nutrition-analyzer__loadingRow">
          <span className="nutrition-analyzer__spinner" aria-hidden />
          <p className="nutrition-analyzer__loading">Analyzing meal…</p>
        </div>
      )}
      {error && <p className="nutrition-analyzer__error">{error}</p>}
      {analysisData && <AnalysisReport data={analysisData} />}

      {mealOutput && (
        <div className="nutrition-analyzer__results">
          <h2 className="nutrition-analyzer__resultsTitle">Analysis</h2>

          <div className="nutrition-analyzer__resultsCard">
            <h3 className="nutrition-analyzer__resultsSubTitle">Foods</h3>
            <div className="nutrition-analyzer__table">
              <div className="nutrition-analyzer__tableHead">
                <div>Name</div>
                <div>Qty</div>
                <div>Cal</div>
                <div>P</div>
                <div>C</div>
                <div>F</div>
              </div>
              {mealOutput.food.map((f, idx) => (
                <div
                  className="nutrition-analyzer__tableRow"
                  key={`${f?.name || "food"}-${idx}`}
                >
                  <div>{f?.name || "-"}</div>
                  <div>{f?.quantity || "-"}</div>
                  <div>{f?.calories ?? "-"}</div>
                  <div>{f?.protein ?? "-"}</div>
                  <div>{f?.carbs ?? "-"}</div>
                  <div>{f?.fat ?? "-"}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="nutrition-analyzer__resultsCard">
            <h3 className="nutrition-analyzer__resultsSubTitle">Totals</h3>
            <div className="nutrition-analyzer__totals">
              <div>
                <span>Calories</span>
                <strong>{mealOutput.total?.calories ?? "-"}</strong>
              </div>
              <div>
                <span>Protein</span>
                <strong>{mealOutput.total?.protein ?? "-"}</strong>
              </div>
              <div>
                <span>Carbs</span>
                <strong>{mealOutput.total?.carbs ?? "-"}</strong>
              </div>
              <div>
                <span>Fat</span>
                <strong>{mealOutput.total?.fat ?? "-"}</strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default NutritionAnalyzer;
