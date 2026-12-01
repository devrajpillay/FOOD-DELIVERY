import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Camera, ScanLine, Upload } from "lucide-react";
import { CameraCapture } from "./CameraCapture";
import { ImageUpload } from "./ImageUpload";
import { analyzeFoodImage } from "../../services/mealAiService";
import "./NutritionAnalyzer.css";

function metric(value) {
  const match = String(value ?? "").match(/-?\d+(\.\d+)?/);
  return match ? Math.round(Number(match[0]) * 10) / 10 : "–";
}

function normalize(raw) {
  const output = (Array.isArray(raw) ? raw[0] : raw)?.output;
  if (output?.status !== "success" || !Array.isArray(output.food) || !output.total) {
    throw new Error("The scanner couldn’t identify this meal. Try another image.");
  }
  return output;
}

export default function NutritionAnalyzer() {
  const [searchParams, setSearchParams] = useSearchParams();
  const mode = searchParams.get("mode") === "upload" ? "upload" : "camera";
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const request = useRef(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setResult(null); setError(""); setBusy(false);
    return () => request.current?.abort();
  }, [mode]);

  async function handleImage(file) {
    request.current?.abort();
    setError("");
    setResult(null);
    setBusy(Boolean(file));
    if (!file) return;
    const controller = new AbortController();
    request.current = controller;
    const startedIn = mode;
    const active = () => !controller.signal.aborted && modeRef.current === startedIn && request.current === controller;
    try {
      const output = normalize(await analyzeFoodImage(file, controller.signal));
      if (active()) setResult(output);
    } catch (failure) {
      if (active()) setError(failure.message);
    } finally {
      if (active()) setBusy(false);
    }
  }

  return (
    <section className="flow-page nutrition-analyzer" aria-labelledby="scanner-title">
      <p className="section-kicker"><ScanLine size={16} /> PHOTO ANALYSIS</p>
      <h1 id="scanner-title">Meal scanner</h1>
      <p className="scanner-description">Take or upload a food photo for an estimate of calories and macronutrients.</p>
      <div className="flow-card scanner-card">
        <div className="nutrition-analyzer__tabs" aria-label="Image source">
          <button type="button" className="soft-action" aria-pressed={mode === "camera"} onClick={() => setSearchParams({ mode: "camera" })}><Camera size={17} /> Camera</button>
          <button type="button" className="soft-action" aria-pressed={mode === "upload"} onClick={() => setSearchParams({ mode: "upload" })}><Upload size={17} /> Upload image</button>
        </div>
        {mode === "camera" ? <CameraCapture onCapture={handleImage} disabled={busy} /> : <ImageUpload onCapture={handleImage} disabled={busy} />}
        {busy && <p className="scanner-feedback" role="status">Analyzing your meal…</p>}
        {error && <p className="notice scanner-feedback" role="alert">{error}</p>}
      </div>

      {result && <div className="flow-card scanner-results" aria-live="polite">
        <h2>Estimated nutrition</h2>
        <dl>{[["Calories", "calories_kcal", "kcal"], ["Protein", "protein_g", "g"], ["Carbs", "carbs_g", "g"], ["Fat", "fat_g", "g"]].map(([label, key, unit]) => (
          <div key={key}><dt>{label}</dt><dd>{metric(result.total[key])} <small>{unit}</small></dd></div>
        ))}</dl>
        <div className="scanner-table-wrap"><table>
          <thead><tr><th scope="col">Food</th><th scope="col">Weight (g)</th><th scope="col">Calories</th><th scope="col">Protein (g)</th><th scope="col">Carbs (g)</th><th scope="col">Fat (g)</th></tr></thead>
          <tbody>{result.food.filter(Boolean).map((food, index) => <tr key={index}><th scope="row">{food.name || "Food"}</th>
            {["quantity_g", "calories_kcal", "protein_g", "carbs_g", "fat_g"].map((key) => <td key={key}>{metric(food[key])}</td>)}</tr>)}
          </tbody>
        </table></div>
      </div>}
    </section>
  );
}
