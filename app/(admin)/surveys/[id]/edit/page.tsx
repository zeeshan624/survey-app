"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

type SurveyField = {
  _id: string;
  label: string;
  type: string;
  required: boolean;
};

const MASTER_FIELDS = [
  { key: "dts_id", label: "DTS ID", locked: true },
  { key: "dts_name", label: "DTS Name", locked: false },
  { key: "feeder_id", label: "Feeder ID", locked: false },
  { key: "feeder_name", label: "Feeder Name", locked: false },
  { key: "rating", label: "Rating", locked: false },
  { key: "type", label: "Type", locked: false },
];

export default function EditSurveyPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [folderId, setFolderId] = useState("");
  const [folderName, setFolderName] = useState("");
  const [status, setStatus] = useState<"draft" | "active" | "closed">("draft");

  // orderedFields: is folder ke SAARE fields (purani + newly added, sab
  // milakar) - admin checkbox se decide karta hai kaunse is survey me
  // shamil rahein
  const [orderedFields, setOrderedFields] = useState<SurveyField[]>([]);
  const [selectedFields, setSelectedFields] = useState<string[]>([]);
  const [masterFields, setMasterFields] = useState<string[]>([]);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      const surveyRes = await fetch(`/api/surveys/${id}`);
      const surveyData = await surveyRes.json();
      if (!surveyRes.ok || !surveyData.survey) {
        setError("Survey nahi mila");
        setLoading(false);
        return;
      }

      const survey = surveyData.survey;
      setTitle(survey.title);
      setDescription(survey.description || "");
      setFolderId(survey.folderId?._id || "");
      setFolderName(survey.folderId?.name || "");
      setStatus(survey.status);
      setMasterFields(survey.masterFields || []);

      const currentFieldIds: string[] = (survey.fields || []).map(
        (f: SurveyField) => f._id
      );

      // Folder ke SAARE fields fetch karte hain (agar admin ne baad me
      // nayi fields folder me add ki hain to wo bhi yahan aa jayengi,
      // taake unhe is existing survey me add kiya ja sake)
      const fieldsRes = await fetch(`/api/fields?folderId=${survey.folderId?._id}`);
      const fieldsData = await fieldsRes.json();
      const allFolderFields: SurveyField[] = fieldsData.fields || [];

      // Order: pehle wahi fields jo survey me already hain (unki
      // maujooda tarteeb ke sath), phir folder ki baaki (nayi) fields
      // neeche - taake admin unhe check kar ke add kar sake
      const currentInOrder = (survey.fields || []) as SurveyField[];
      const newOnes = allFolderFields.filter(
        (f) => !currentFieldIds.includes(f._id)
      );

      setOrderedFields([...currentInOrder, ...newOnes]);
      setSelectedFields(currentFieldIds);
      setLoading(false);
    }

    load();
  }, [id]);

  function toggleMasterField(key: string) {
    setMasterFields((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  }

  function toggleField(fieldId: string) {
    setSelectedFields((prev) =>
      prev.includes(fieldId) ? prev.filter((f) => f !== fieldId) : [...prev, fieldId]
    );
  }

  function moveFieldUp(index: number) {
    if (index === 0) return;
    setOrderedFields((prev) => {
      const updated = [...prev];
      [updated[index - 1], updated[index]] = [updated[index], updated[index - 1]];
      return updated;
    });
  }

  function moveFieldDown(index: number) {
    setOrderedFields((prev) => {
      if (index === prev.length - 1) return prev;
      const updated = [...prev];
      [updated[index], updated[index + 1]] = [updated[index + 1], updated[index]];
      return updated;
    });
  }

  function handleDragStart(index: number) {
    setDragIndex(index);
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
  }

  function handleDrop(dropIndex: number) {
    if (dragIndex === null || dragIndex === dropIndex) {
      setDragIndex(null);
      return;
    }
    setOrderedFields((prev) => {
      const updated = [...prev];
      const [moved] = updated.splice(dragIndex, 1);
      updated.splice(dropIndex, 0, moved);
      return updated;
    });
    setDragIndex(null);
  }

  async function handleSave() {
    setError("");
    if (!title.trim()) {
      setError("Survey ka naam zaroori hai");
      return;
    }

    setSaving(true);
    try {
      const fieldsInOrder = orderedFields
        .filter((f) => selectedFields.includes(f._id))
        .map((f) => f._id);

      const res = await fetch(`/api/surveys/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          masterFields,
          fields: fieldsInOrder,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Survey update nahi hua");
        setSaving(false);
        return;
      }
      router.push("/surveys");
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
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold text-gray-900 sm:text-xl">
            Survey edit karein
          </h1>
          {status === "active" && (
            <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-700">
              Live / Active
            </span>
          )}
        </div>
        {status === "active" && (
          <p className="mt-1 text-xs text-amber-600">
            Ye survey abhi live hai — fields add/remove karne se field staff ko naya
            form turant nazar aayega (agla Master Data Refresh ke baad mobile app
            par bhi). Purana collected data mehfooz rahega.
          </p>
        )}

        <div className="mt-6 flex flex-col gap-4">
          <div className="rounded-lg border border-gray-200 bg-white p-4 sm:p-5">
            <p className="mb-3 text-sm font-medium text-gray-500">Buniyadi maloomat</p>
            <label className="block text-sm font-medium text-gray-700">Survey ka naam</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
            <label className="mt-4 block text-sm font-medium text-gray-700">Tafseel (optional)</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="mt-1.5 w-full resize-none rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
            <p className="mt-3 text-xs text-gray-400">
              Folder: <span className="font-medium text-gray-600">{folderName}</span>{" "}
              (folder badalna ho to naya survey banayein)
            </p>
          </div>

          <div className="rounded-lg border border-gray-200 bg-white p-4 sm:p-5">
            <p className="mb-3 text-sm font-medium text-gray-500">Master data se kaunse fields dikhayein?</p>
            <div className="grid grid-cols-2 gap-2">
              {MASTER_FIELDS.map((f) => (
                <label
                  key={f.key}
                  className={`flex items-center gap-2 rounded-md p-2 text-sm ${
                    f.locked ? "text-gray-500" : "text-gray-700"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={masterFields.includes(f.key)}
                    onChange={() => !f.locked && toggleMasterField(f.key)}
                    disabled={f.locked}
                    className="h-4 w-4"
                  />
                  {f.label}
                </label>
              ))}
            </div>
          </div>

          {orderedFields.length > 0 && (
            <div className="rounded-lg border border-gray-200 bg-white p-4 sm:p-5">
              <p className="mb-1 text-sm font-medium text-gray-500">
                Is survey me kaunse fields shamil hon?
              </p>
              <p className="mb-3 text-xs text-gray-400">
                Row ko drag kar ke ya arrows se tarteeb badlein. Naye fields (agar
                folder me baad me add hui hon) neeche unchecked milengi - check kar ke
                is survey me add kar sakte hain.
              </p>
              <div className="flex flex-col gap-2">
                {orderedFields.map((field, index) => {
                  return (
                    <div
                      key={field._id}
                      draggable
                      onDragStart={() => handleDragStart(index)}
                      onDragOver={handleDragOver}
                      onDrop={() => handleDrop(index)}
                      className={`flex items-center gap-2 rounded-md border p-2 text-sm text-gray-700 ${
                        dragIndex === index ? "border-blue-300 bg-blue-50" : "border-gray-100"
                      }`}
                    >
                      <span
                        className="cursor-grab select-none text-gray-300 hover:text-gray-500"
                        title="Drag kar ke order badlein"
                      >
                        ⠿⠿
                      </span>

                      <div className="flex flex-col">
                        <button
                          type="button"
                          onClick={() => moveFieldUp(index)}
                          disabled={index === 0}
                          className="rounded p-0.5 text-gray-400 hover:text-gray-700 disabled:opacity-25"
                          aria-label="Upar le jayein"
                        >
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          onClick={() => moveFieldDown(index)}
                          disabled={index === orderedFields.length - 1}
                          className="rounded p-0.5 text-gray-400 hover:text-gray-700 disabled:opacity-25"
                          aria-label="Neeche le jayein"
                        >
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </button>
                      </div>

                      <input
                        type="checkbox"
                        checked={selectedFields.includes(field._id)}
                        onChange={() => toggleField(field._id)}
                        className="h-4 w-4"
                      />

                      <span className="w-5 text-xs text-gray-400">{index + 1}.</span>

                      <span className="flex-1">{field.label}</span>

                      {!selectedFields.includes(field._id) && (
                        <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-600">
                          Naya
                        </span>
                      )}

                      <span className="text-xs text-gray-400">
                        {field.type}
                        {field.required ? " • zaroori" : ""}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex gap-3">
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex-1 rounded-md bg-blue-600 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
            >
              {saving ? "Save ho raha hai..." : "Changes save karein"}
            </button>
            <button
              type="button"
              onClick={() => router.push("/surveys")}
              className="rounded-md border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
