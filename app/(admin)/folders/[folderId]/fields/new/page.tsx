"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";

const FIELD_TYPES = [
  { value: "text", label: "Text" },
  { value: "number", label: "Number" },
  { value: "image", label: "Image" },
  { value: "select", label: "Select" },
  { value: "date", label: "Date" },
  { value: "yesno", label: "Yes/No" },
];

const FOLLOWUP_TYPES = [
  { value: "text", label: "Text" },
  { value: "number", label: "Number" },
  { value: "image", label: "Image" },
];

export default function NewFieldPage() {
  const { folderId } = useParams<{ folderId: string }>();
  const router = useRouter();

  const [label, setLabel] = useState("");
  const [type, setType] = useState("text");
  const [required, setRequired] = useState(false);
  const [conditionalEnabled, setConditionalEnabled] = useState(false);
  const [triggerOn, setTriggerOn] = useState<"yes" | "no">("no");
  const [followUpLabel, setFollowUpLabel] = useState("");
  const [followUpType, setFollowUpType] = useState("text");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!label.trim()) {
      setError("Field ka naam zaroori hai");
      return;
    }

    if (type === "yesno" && conditionalEnabled && !followUpLabel.trim()) {
      setError("Follow-up field ka naam zaroori hai");
      return;
    }

    setSaving(true);
    try {
      const payload: any = { folderId, label, type, required };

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
      }

      const res = await fetch("/api/fields", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Field save nahi hua");
        setSaving(false);
        return;
      }

      router.push(`/folders/${folderId}/fields`);
    } catch (err) {
      setError("Kuch masla aaya, dobara koshish karein");
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-xl">
        <h1 className="text-lg font-semibold text-gray-900 sm:text-xl">
          Naya field banayein
        </h1>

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
            placeholder="jaise: Working fine"
            className="mt-1.5 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          />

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
                      onChange={(e) =>
                        setTriggerOn(e.target.value as "yes" | "no")
                      }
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
                    placeholder="Follow-up field ka naam (jaise: Maintenance details)"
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
              {saving ? "Save ho raha hai..." : "Field save karein"}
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