"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { EMPLOYEES, getEmployeeName } from "@/lib/employeeData";

type SurveyField = {
  _id: string;
  key: string;
  label: string;
  type: string;
  required: boolean;
  options?: string[];
  conditional?: {
    enabled: boolean;
    triggerOn?: "yes" | "no";
    followUp?: { key: string; label: string; type: string; required: boolean };
  };
};

type Survey = {
  _id: string;
  title: string;
  masterFields: string[];
  fields: SurveyField[];
};

type MasterRecord = {
  dts_id: string;
  dts_name: string;
  feeder_id: string;
  feeder_name: string;
  rating?: string;
  type?: string;
};

const MASTER_LABELS: Record<string, string> = {
  dts_id: "DTS ID",
  dts_name: "DTS Name",
  feeder_id: "Feeder ID",
  feeder_name: "Feeder Name",
  rating: "Rating",
  type: "Type",
};

type Step = "search" | "verify" | "form";
type DuplicateAction = "replace" | "new" | null;

export default function SurveyFormPage() {
  const { surveyId, dtsId } = useParams<{ surveyId: string; dtsId: string }>();
  const router = useRouter();

  const [survey, setSurvey] = useState<Survey | null>(null);
  const [master, setMaster] = useState<MasterRecord | null>(null);
  const [responses, setResponses] = useState<Record<string, any>>({});
  const [imageUploading, setImageUploading] = useState<Record<string, boolean>>({});
  const [locationCapturing, setLocationCapturing] = useState<Record<string, boolean>>({});
  const [locationError, setLocationError] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  const [step, setStep] = useState<Step>("search");
  const [dtsInput, setDtsInput] = useState(dtsId || "");
  const [searching, setSearching] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [duplicateAction, setDuplicateAction] = useState<DuplicateAction>(null);
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);

  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    fetch(`/api/surveys/${surveyId}`)
      .then((res) => res.json())
      .then((data) => {
        setSurvey(data.survey);
        setLoading(false);
      });
  }, [surveyId]);

  async function handleDtsSearch() {
    if (!dtsInput.trim()) return;
    setSearching(true);
    setNotFound(false);
    setMaster(null);
    setError("");

    try {
      const res = await fetch(
        `/api/masterrecords/search?dts_id=${encodeURIComponent(dtsInput.trim())}`
      );
      const data = await res.json();

      if (!res.ok || !data.record) {
        setNotFound(true);
      } else {
        setMaster(data.record);
        setStep("verify");
      }
    } catch {
      setError("Kuch masla aaya, dobara koshish karein");
    } finally {
      setSearching(false);
    }
  }

  async function handleVerify() {
    const res = await fetch(
      `/api/responses/check?surveyId=${surveyId}&dts_id=${master?.dts_id}`
    );
    const data = await res.json();

    if (data.exists) {
      setLastUpdated(data.lastUpdated);
      setShowDuplicateModal(true);
    } else {
      setStep("form");
    }
  }

  function handleDuplicateChoice(action: DuplicateAction) {
    setDuplicateAction(action);
    setShowDuplicateModal(false);
    setStep("form");
  }

  function setResponse(key: string, value: any) {
    setResponses((prev) => ({ ...prev, [key]: value }));
  }

  function handleCaptureLocation(key: string) {
    if (!navigator.geolocation) {
      setLocationError((prev) => ({ ...prev, [key]: "Ye browser location support nahi karta" }));
      return;
    }

    setLocationCapturing((prev) => ({ ...prev, [key]: true }));
    setLocationError((prev) => ({ ...prev, [key]: "" }));

    navigator.geolocation.getCurrentPosition(
      (position) => {
        // "lat,lng" string format use kar rahe hain - Flutter app bhi
        // isi format me location save karta hai, taake data consistent rahe
        const value = `${position.coords.latitude},${position.coords.longitude}`;
        setResponse(key, value);
        setLocationCapturing((prev) => ({ ...prev, [key]: false }));
      },
      () => {
        setLocationError((prev) => ({
          ...prev,
          [key]: "Location capture nahi ho saki - permission allow karein",
        }));
        setLocationCapturing((prev) => ({ ...prev, [key]: false }));
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  async function handleImageUpload(key: string, file: File) {
    setImageUploading((prev) => ({ ...prev, [key]: true }));
    try {
      const sigRes = await fetch(
        `/api/upload-image?folder=survey-app/${surveyId}`
      );
      const { timestamp, signature, folder, cloudName, apiKey } =
        await sigRes.json();

      const formData = new FormData();
      formData.append("file", file);
      formData.append("timestamp", timestamp);
      formData.append("signature", signature);
      formData.append("folder", folder);
      formData.append("api_key", apiKey);

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: "POST", body: formData }
      );
      const uploadData = await uploadRes.json();
      setResponse(key, uploadData.secure_url);
    } catch {
      setError("Image upload fail hui");
    } finally {
      setImageUploading((prev) => ({ ...prev, [key]: false }));
    }
  }

  function validateForm(): string {
    if (!survey) return "";
    for (const field of survey.fields) {
      if (field.required && !responses[field.key]) {
        return `"${field.label}" zaroori hai`;
      }
      if (
        field.required &&
        field.type === "employee" &&
        !responses[`${field.key}_name`]
      ) {
        return `"${field.label}" ke liye valid Employee Number likhein`;
      }
      if (
        field.conditional?.enabled &&
        field.conditional.followUp?.required &&
        responses[field.key] === field.conditional.triggerOn &&
        !responses[field.conditional.followUp.key]
      ) {
        return `"${field.conditional.followUp.label}" zaroori hai`;
      }
    }
    return "";
  }

  function handleSubmitClick() {
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }
    setError("");
    setShowConfirm(true);
  }

  async function handleConfirmSubmit() {
    setSubmitting(true);
    try {
      const res = await fetch("/api/responses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          surveyId,
          dts_id: master?.dts_id,
          responses,
          mode: duplicateAction === "new" ? "new" : "replace",
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Submit nahi hua");
        setShowConfirm(false);
        setSubmitting(false);
        return;
      }

      setSubmitted(true);
      setShowConfirm(false);
    } catch {
      setError("Submit me masla aaya");
      setShowConfirm(false);
    } finally {
      setSubmitting(false);
    }
  }

  function renderField(field: SurveyField) {
    const value = responses[field.key];
    const showFollowUp =
      field.conditional?.enabled &&
      field.conditional.followUp &&
      value === field.conditional.triggerOn;

    return (
      <div key={field._id} className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-gray-700">
          {field.label}
          {field.required && <span className="ml-1 text-red-500">*</span>}
        </label>

        {field.type === "text" && (
          <input
            type="text"
            value={value || ""}
            onChange={(e) => setResponse(field.key, e.target.value)}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
        )}
        {field.type === "number" && (
          <input
            type="number"
            value={value || ""}
            onChange={(e) => setResponse(field.key, e.target.value)}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
        )}
        {field.type === "date" && (
          <input
            type="date"
            value={value || ""}
            onChange={(e) => setResponse(field.key, e.target.value)}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
        )}
        {field.type === "select" && (
          <select
            value={value || ""}
            onChange={(e) => setResponse(field.key, e.target.value)}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="">-- Select karein --</option>
            {field.options?.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        )}
        {field.type === "yesno" && (
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setResponse(field.key, "yes")}
              className={`flex-1 rounded-md py-2.5 text-sm font-medium border transition-colors ${
                value === "yes"
                  ? "bg-green-600 text-white border-green-600"
                  : "bg-white text-gray-700 border-gray-300"
              }`}
            >
              Yes
            </button>
            <button
              type="button"
              onClick={() => setResponse(field.key, "no")}
              className={`flex-1 rounded-md py-2.5 text-sm font-medium border transition-colors ${
                value === "no"
                  ? "bg-red-500 text-white border-red-500"
                  : "bg-white text-gray-700 border-gray-300"
              }`}
            >
              No
            </button>
          </div>
        )}
        {field.type === "location" && (
          <div className="flex flex-col gap-1.5">
            {value ? (
              <div className="flex items-center justify-between rounded-md border border-gray-300 px-3 py-2 text-sm">
                <span className="text-gray-700">📍 {value}</span>
                <button
                  type="button"
                  onClick={() => handleCaptureLocation(field.key)}
                  className="text-xs text-blue-600"
                >
                  Dobara capture karein
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => handleCaptureLocation(field.key)}
                disabled={locationCapturing[field.key]}
                className="rounded-md border border-dashed border-gray-300 px-4 py-3 text-sm text-gray-500"
              >
                {locationCapturing[field.key]
                  ? "Location capture ho rahi hai..."
                  : "📍 Current Location Capture Karein"}
              </button>
            )}
            {locationError[field.key] && (
              <span className="text-xs text-red-500">{locationError[field.key]}</span>
            )}
          </div>
        )}
        {field.type === "employee" && (
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <input
                type="text"
                inputMode="numeric"
                list={`employee-suggestions-${field.key}`}
                value={value || ""}
                onChange={(e) => {
                  const num = e.target.value;
                  setResponse(field.key, num);
                  const name = getEmployeeName(num);
                  setResponse(`${field.key}_name`, name || "");
                }}
                placeholder="Employee Number likhein"
                className="rounded-md border border-gray-300 px-3 py-2 text-sm"
              />
              {/* Number type karte hi browser suggestions dikhayega (ID - Naam) */}
              <datalist id={`employee-suggestions-${field.key}`}>
                {EMPLOYEES.map((emp) => (
                  <option key={emp.employee_id} value={emp.employee_id}>
                    {emp.employee_name}
                  </option>
                ))}
              </datalist>
              {value && !responses[`${field.key}_name`] && (
                <p className="text-xs text-red-500">
                  Ye Employee Number system me nahi mila
                </p>
              )}
            </div>

            {/* Employee Name - locked, sirf auto-fetch se bharti hai */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700">
                Employee Name
                {field.required && <span className="ml-1 text-red-500">*</span>}
              </label>
              <input
                type="text"
                value={responses[`${field.key}_name`] || ""}
                disabled
                readOnly
                placeholder="Employee number se auto-fetch hoga"
                className="cursor-not-allowed rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-sm text-gray-600"
              />
            </div>
          </div>
        )}
        {field.type === "image" && (
          <div>
            {value ? (
              <div className="flex items-center gap-2">
                <img
                  src={value}
                  alt="uploaded"
                  className="h-20 w-20 rounded-md object-cover"
                />
                <button
                  type="button"
                  onClick={() => setResponse(field.key, null)}
                  className="text-xs text-red-600"
                >
                  Hatayein
                </button>
              </div>
            ) : (
              <label className="flex cursor-pointer items-center gap-2 rounded-md border border-dashed border-gray-300 px-4 py-3 text-sm text-gray-500">
                {imageUploading[field.key]
                  ? "Upload ho raha hai..."
                  : "Image select karein"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleImageUpload(field.key, file);
                  }}
                />
              </label>
            )}
          </div>
        )}
        {showFollowUp && field.conditional?.followUp && (
          <div className="ml-3 border-l-2 border-blue-200 pl-3">
            <label className="text-sm font-medium text-gray-600">
              {field.conditional.followUp.label}
              {field.conditional.followUp.required && (
                <span className="ml-1 text-red-500">*</span>
              )}
            </label>
            {field.conditional.followUp.type === "location" ? (
              <div className="mt-1 flex flex-col gap-1.5">
                {responses[field.conditional.followUp.key] ? (
                  <div className="flex items-center justify-between rounded-md border border-gray-300 px-3 py-2 text-sm">
                    <span className="text-gray-700">
                      📍 {responses[field.conditional.followUp.key]}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCaptureLocation(field.conditional!.followUp!.key)}
                      className="text-xs text-blue-600"
                    >
                      Dobara capture karein
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleCaptureLocation(field.conditional!.followUp!.key)}
                    className="rounded-md border border-dashed border-gray-300 px-4 py-3 text-sm text-gray-500"
                  >
                    📍 Current Location Capture Karein
                  </button>
                )}
              </div>
            ) : (
              <input
                type={
                  field.conditional.followUp.type === "number" ? "number" : "text"
                }
                value={responses[field.conditional.followUp.key] || ""}
                onChange={(e) =>
                  setResponse(field.conditional!.followUp!.key, e.target.value)
                }
                className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              />
            )}
          </div>
        )}
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-gray-500">Load ho raha hai...</p>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-4">
        <div className="rounded-full bg-green-100 p-4">
          <svg
            className="h-8 w-8 text-green-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
        <h2 className="mt-4 text-lg font-semibold text-gray-900">
          Submit ho gaya!
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          DTS ID {master?.dts_id} ka record save ho gaya.
        </p>
        <button
          onClick={() => {
            setStep("search");
            setMaster(null);
            setDtsInput("");
            setResponses({});
            setDuplicateAction(null);
            setSubmitted(false);
          }}
          className="mt-6 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white"
        >
          Naya DTS ID fill karein
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-lg">
        <h1 className="text-lg font-semibold text-gray-900">{survey?.title}</h1>

        {/* DTS ID input + check */}
        <div className="mt-4 rounded-lg border border-gray-200 bg-white p-4">
          <label className="text-sm font-medium text-gray-700">DTS ID</label>
          <div className="mt-1.5 flex gap-2">
            <input
              type="text"
              value={dtsInput}
              onChange={(e) => {
                setDtsInput(e.target.value);
                setMaster(null);
                setStep("search");
                setNotFound(false);
              }}
              placeholder="DTS ID likhein..."
              className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
            <button
              onClick={handleDtsSearch}
              disabled={searching || !dtsInput.trim()}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
              {searching ? "..." : "Check"}
            </button>
          </div>

          {notFound && (
            <p className="mt-2 text-sm text-red-600">
              Ye DTS ID system me nahi mila.
            </p>
          )}

          {/* Master data - read only */}
          {master && (
            <div className="mt-3">
              <table className="w-full text-sm">
                <tbody>
                  {survey?.masterFields.map((key) => (
                    <tr key={key}>
                      <td className="py-1 text-gray-500">
                        {MASTER_LABELS[key]}
                      </td>
                      <td className="py-1 text-right font-medium text-gray-900">
                        {(master as any)[key] || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Verify button - sirf verify step par dikhega */}
              {step === "verify" && (
                <button
                  onClick={handleVerify}
                  className="mt-3 w-full rounded-md bg-green-600 px-4 py-2.5 text-sm font-medium text-white"
                >
                  ✓ Verify karein — form kholein
                </button>
              )}
            </div>
          )}
        </div>

        {/* Form fields - sirf verify ke baad */}
        {step === "form" && (
          <>
            <div className="mt-4 flex flex-col gap-4 rounded-lg border border-gray-200 bg-white p-4">
              {survey?.fields.map((field) => renderField(field))}
            </div>

            {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

            <button
              onClick={handleSubmitClick}
              className="mt-4 w-full rounded-md bg-blue-600 px-4 py-3 text-sm font-medium text-white"
            >
              Submit karein
            </button>
          </>
        )}
      </div>

      {/* Duplicate warning modal */}
      {showDuplicateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-md rounded-lg bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-amber-100 p-2">
                <svg
                  className="h-5 w-5 text-amber-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>
              <h2 className="text-base font-semibold text-gray-900">
                Data pehle se maujood hai!
              </h2>
            </div>

            <p className="mt-3 text-sm text-gray-600">
              DTS ID{" "}
              <span className="font-medium">{master?.dts_id}</span> ka data is
              survey me pehle se submit ho chuka hai.
            </p>
            {lastUpdated && (
              <p className="mt-1 text-xs text-gray-400">
                Aakhri update: {new Date(lastUpdated).toLocaleString()}
              </p>
            )}

            <p className="mt-3 text-sm font-medium text-gray-700">
              Aap kya karna chahte hain?
            </p>

            <div className="mt-3 flex flex-col gap-2">
              <button
                onClick={() => handleDuplicateChoice("replace")}
                className="w-full rounded-md bg-amber-500 px-4 py-2.5 text-sm font-medium text-white"
              >
                Purana data replace karein (update)
              </button>
              <button
                onClick={() => handleDuplicateChoice("new")}
                className="w-full rounded-md bg-blue-600 px-4 py-2.5 text-sm font-medium text-white"
              >
                Naya entry banayein (alag record)
              </button>
              <button
                onClick={() => {
                  setShowDuplicateModal(false);
                  setStep("search");
                  setMaster(null);
                  setDtsInput("");
                }}
                className="w-full rounded-md border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700"
              >
                Cancel — wapis jayen
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-md rounded-lg bg-white p-5">
            <h2 className="text-base font-semibold text-gray-900">
              Data confirm karein
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Submit karne se pehle apna bhara hua data check karein:
            </p>

            <div className="mt-4 max-h-64 overflow-y-auto rounded-md bg-gray-50 p-3">
              {survey?.masterFields.map((key) => (
                <div key={key} className="flex justify-between py-1 text-sm">
                  <span className="text-gray-500">{MASTER_LABELS[key]}</span>
                  <span className="font-medium">
                    {(master as any)?.[key] || "—"}
                  </span>
                </div>
              ))}
              <div className="my-2 border-t border-gray-200" />
              {survey?.fields.map((field) => (
                <div key={field._id}>
                  <div className="flex justify-between py-1 text-sm">
                    <span className="text-gray-500">{field.label}</span>
                    <span className="font-medium">
                      {responses[field.key]
                        ? field.type === "image"
                          ? "Image ✓"
                          : field.type === "employee"
                          ? `${responses[field.key]}${
                              responses[`${field.key}_name`]
                                ? ` (${responses[`${field.key}_name`]})`
                                : ""
                            }`
                          : String(responses[field.key])
                        : "—"}
                    </span>
                  </div>
                  {field.conditional?.enabled &&
                    field.conditional.followUp &&
                    responses[field.key] === field.conditional.triggerOn && (
                      <div className="flex justify-between py-1 pl-4 text-sm">
                        <span className="text-gray-400">
                          {field.conditional.followUp.label}
                        </span>
                        <span className="font-medium">
                          {responses[field.conditional.followUp.key] || "—"}
                        </span>
                      </div>
                    )}
                </div>
              ))}
            </div>

            {duplicateAction && (
              <p className="mt-2 text-xs text-amber-600">
                {duplicateAction === "replace"
                  ? "⚠ Purana data replace hoga"
                  : "✦ Naya alag record banega"}
              </p>
            )}

            <div className="mt-4 flex gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 rounded-md border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700"
              >
                Wapis edit karein
              </button>
              <button
                onClick={handleConfirmSubmit}
                disabled={submitting}
                className="flex-1 rounded-md bg-blue-600 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
              >
                {submitting ? "Submit ho raha hai..." : "Confirm & Submit"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}