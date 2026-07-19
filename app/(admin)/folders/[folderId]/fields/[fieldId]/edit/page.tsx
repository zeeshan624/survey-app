"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

const FIELD_TYPES = [
  { value: "text", label: "Text" },
  { value: "number", label: "Number" },
  { value: "image", label: "Image" },
  { value: "select", label: "Select" },
  { value: "date", label: "Date" },
  { value: "yesno", label: "Yes/No" },
  { value: "location", label: "Location (GPS)" },
  { value: "employee", label: "Employee Number (naam auto-fetch)" },
];

const FOLLOWUP_TYPES = [
  { value: "text", label: "Text" },
  { value: "number", label: "Number" },
  { value: "image", label: "Image" },
  { value: "location", label: "Location (GPS)" },
];

type FieldData = {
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

export default function EditFieldPage() {
  const { folderId, fieldId } = useParams<{ folderId: string; fieldId: string }>();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [originalType, setOriginalType] = useState("text");
  const [fieldKey, setFieldKey] = useState("");

  const [label, setLabel] = useState("");
  const [type, setType] = useState("text");
  const [required, setRequired] = useState(false);
  const [conditionalEnabled, setConditionalEnabled] = useState(false);
  const [triggerOn, setTriggerOn] = useState<"yes" | "no">("no");
  const [followUpLabel, setFollowUpLabel] = useState("");
  const [followUpType, setFollowUpType] = useState("text");
  const [options, setOptions] = useState<string[]>([""]);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // Field ki maujooda tafseel folder ke fields list se nikal rahe hain
    // (poori list fetch karna simple hai, alag "single field" API ki
    // zaroorat nahi)
    fetch(`/api/fields?folderId=${folderId}`)
      .then((res) => res.json())
      .then((data) => {
        const field: FieldData | undefined = (data.fields || []).find(
          (f: FieldData) => f._id === fieldId
        );
        if (!field) {
          setError("Field nahi mila");
          setLoading(false);
          return;
        }

        setFieldKey(field.key);
        setLabel(field.label);
        setType(field.type);
        setOriginalType(field.type);
        setRequired(field.required);

        if (field.options && field.options.length > 0) {
          setOptions(field.options);
        }

        if (field.conditional?.enabled) {
          setConditionalEnabled(true);
          setTriggerOn(field.conditional.triggerOn || "no");
          setFollowUpLabel(field.conditional.followUp?.label || "");
          setFollowUpType(field.conditional.followUp?.type || "text");
        }

        setLoading(false);
      });
  }, [folderId, fieldId]);

  function addOption() {
    setOptions((prev) => [...prev, ""]);
  }

  function updateOption(index: number, value: string) {
    setOptions((prev) => prev.map((opt, i) => (i === index ? value : opt)));
  }

  function removeOption(index: number) {
    setOptions((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!label.trim()) {
      setError("Field ka naam zaroori hai");
      return;
    }

    // Agar type badal raha hai (jaise location -> image), to purana data
    // naye type me convert nahi hoga - sirf ek dafa confirm kara lete hain
    if (type !== originalType) {
      const confirmed = confirm(
        `Aap field ka type "${originalType}" se "${type}" me badal rahe hain.\n\n` +
          `Is field par jo purana data pehle se collect ho chuka hai wo waisa hi rahega ` +
          `(convert nahi hoga) - lekin ab wo naye type ke hisab se dikhaya jayega, ` +
          `is liye purani entries theek se nazar nahi aa sakti (jaise image ki jagah text, ` +
          `ya location ki jagah broken image). Sirf naya data jo ab collect hoga wo ` +
          `naye type ke mutabiq sahi hoga.\n\nContinue karein?`
      );
      if (!confirmed) return;
    }

    if (type === "yesno" && conditionalEnabled && !followUpLabel.trim()) {
      setError("Follow-up field ka naam zaroori hai");
      return;
    }

    const cleanedOptions = options.map((o) => o.trim()).filter(Boolean);
    if (type === "select" && cleanedOptions.length < 1) {
      setError("Kam se kam 1 option add karein");
      return;
    }

    setSaving(true);
    try {
      // NOTE: "key" jaan bujh kar payload me shamil nahi kiya - isay
      // change karne se purana response data is field se disconnect ho
      // jata (kyunke responses key se link hote hain, label se nahi).
      const payload: any = { label, type, required };

      if (type === "select") {
        payload.options = cleanedOptions;
      } else {
        payload.options = [];
      }

      if (type === "yesno" && conditionalEnabled) {
        payload.conditional = {
          enabled: true,
          triggerOn,
          followUp: {
            key: followUpLabel.toLowerCase().trim().replace(/\s+/g, "_"),
            label: followUpLabel,
            type: followUpType,
            required: false,
          },
        };
      } else {
        payload.conditional = { enabled: false };
      }

      const res = await fetch(`/api/fields/${fieldId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Field update nahi hua");
        setSaving(false);
        return;
      }

      router.push(`/folders/${folderId}/fields`);
    } catch (err) {
      setError("Kuch masla aaya, dobara koshish karein");
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 py-6">
        <p className="text-sm text-gray-500">Load ho raha hai...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-xl">
        <h1 className="text-lg font-semibold text-gray-900 sm:text-xl">
          Field edit karein
        </h1>
        <p className="mt-1 text-xs text-amber-600">
          Ye field agar dusri surveys me bhi use ho rahi ho (isi folder ke andar), to
          ye change wahan bhi lagu hoga.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-6 rounded-lg border border-gray-200 bg-white p-4 sm:p-6"
        >
          <label className="block text-sm font-medium text-gray-700">
            Field ka naam
          </label>
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="mt-1.5 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          />

          <p className="mt-2 text-xs text-gray-400">
            Internal key: <span className="font-mono">{fieldKey}</span> (ye change nahi
            hoga - purana data isi se link hai)
          </p>

          <label className="mt-4 block text-sm font-medium text-gray-700">
            Field ka type
          </label>
          <select
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              if (e.target.value !== "yesno") setConditionalEnabled(false);
            }}
            className="mt-1.5 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          >
            {FIELD_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
          {type !== originalType && (
            <p className="mt-1.5 text-xs text-amber-600">
              ⚠️ Type badal raha hai - purana data convert nahi hoga (neeche note dekhein).
            </p>
          )}

          <div className="mt-4 flex items-center gap-2">
            <input
              type="checkbox"
              id="required"
              checked={required}
              onChange={(e) => setRequired(e.target.checked)}
              className="h-4 w-4"
            />
            <label htmlFor="required" className="text-sm text-gray-700">
              Ye field zaroori hai (required)
            </label>
          </div>

          {type === "select" && (
            <div className="mt-4 rounded-md bg-gray-50 p-3">
              <label className="block text-sm font-medium text-gray-700">
                Options (jawab ke choices)
              </label>
              <div className="mt-2 flex flex-col gap-2">
                {options.map((opt, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => updateOption(index, e.target.value)}
                      placeholder={`Option ${index + 1}`}
                      className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm"
                    />
                    {options.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeOption(index)}
                        className="rounded-md border border-gray-300 px-2.5 py-2 text-sm text-red-600"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={addOption}
                className="mt-2 rounded-md border border-dashed border-gray-300 px-3 py-1.5 text-sm text-blue-600"
              >
                + Option add karein
              </button>
            </div>
          )}

          {type === "yesno" && (
            <div className="mt-4 rounded-md bg-gray-50 p-3">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="conditionalEnabled"
                  checked={conditionalEnabled}
                  onChange={(e) => setConditionalEnabled(e.target.checked)}
                  className="h-4 w-4"
                />
                <label
                  htmlFor="conditionalEnabled"
                  className="text-sm font-medium text-gray-700"
                >
                  Conditional follow-up chahiye?
                </label>
              </div>

              {conditionalEnabled && (
                <div className="mt-3 flex flex-col gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-sm text-gray-600">
                    <span>Extra field khule jab jawab ho:</span>
                    <select
                      value={triggerOn}
                      onChange={(e) => setTriggerOn(e.target.value as "yes" | "no")}
                      className="rounded-md border border-gray-300 px-2 py-1 text-sm"
                    >
                      <option value="yes">Yes</option>
                      <option value="no">No</option>
                    </select>
                  </div>

                  <input
                    type="text"
                    value={followUpLabel}
                    onChange={(e) => setFollowUpLabel(e.target.value)}
                    placeholder="Follow-up field ka naam"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                  />

                  <select
                    value={followUpType}
                    onChange={(e) => setFollowUpType(e.target.value)}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                  >
                    {FOLLOWUP_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          )}

          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

          <div className="mt-5 flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-blue-600 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
            >
              {saving ? "Save ho raha hai..." : "Changes save karein"}
            </button>
            <button
              type="button"
              onClick={() => router.push(`/folders/${folderId}/fields`)}
              className="rounded-md border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
