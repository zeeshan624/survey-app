"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Folder = {
  _id: string;
  name: string;
  dtsLinked: boolean;
};

type SurveyField = {
  _id: string;
  label: string;
  type: string;
  required: boolean;
};

const MASTER_FIELDS = [
  { key: "dts_id", label: "DTS ID", defaultChecked: true, locked: true },
  { key: "dts_name", label: "DTS Name", defaultChecked: true, locked: false },
  { key: "feeder_id", label: "Feeder ID", defaultChecked: true, locked: false },
  { key: "feeder_name", label: "Feeder Name", defaultChecked: true, locked: false },
  { key: "rating", label: "Rating", defaultChecked: false, locked: false },
  { key: "type", label: "Type", defaultChecked: false, locked: false },
];

export default function NewSurveyPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [folderId, setFolderId] = useState("");
  const [folders, setFolders] = useState<Folder[]>([]);

  // orderedFields: folder ke saare fields, admin jis tarteeb me chahe unhe
  // drag kar ke ya arrows se upar-neeche kar sakta hai
  const [orderedFields, setOrderedFields] = useState<SurveyField[]>([]);
  const [selectedFields, setSelectedFields] = useState<string[]>([]);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const [masterFields, setMasterFields] = useState<string[]>([
    "dts_id", "dts_name", "feeder_id", "feeder_name",
  ]);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/folders")
      .then((res) => res.json())
      .then((data) => setFolders(data.folders || []));
  }, []);

  useEffect(() => {
    if (!folderId) {
      setOrderedFields([]);
      setSelectedFields([]);
      return;
    }
    fetch(`/api/fields?folderId=${folderId}`)
      .then((res) => res.json())
      .then((data) => {
        const fields = data.fields || [];
        setOrderedFields(fields);
        setSelectedFields(fields.map((f: SurveyField) => f._id));
      });
  }, [folderId]);

  function toggleMasterField(key: string) {
    setMasterFields((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  }

  function toggleField(id: string) {
    setSelectedFields((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    );
  }

  // Field ko ek position upar le jayein
  function moveFieldUp(index: number) {
    if (index === 0) return;
    setOrderedFields((prev) => {
      const updated = [...prev];
      [updated[index - 1], updated[index]] = [updated[index], updated[index - 1]];
      return updated;
    });
  }

  // Field ko ek position neeche le jayein
  function moveFieldDown(index: number) {
    setOrderedFields((prev) => {
      if (index === prev.length - 1) return prev;
      const updated = [...prev];
      [updated[index], updated[index + 1]] = [updated[index + 1], updated[index]];
      return updated;
    });
  }

  // ---- Drag-and-drop reordering ----
  function handleDragStart(index: number) {
    setDragIndex(index);
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault(); // zaroori hai warna drop event fire nahi hoga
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

  async function handleSave(status: "draft" | "active") {
    setError("");
    if (!title.trim()) { setError("Survey ka naam zaroori hai"); return; }
    if (!folderId) { setError("Folder select karna zaroori hai"); return; }

    status === "draft" ? setSaving(true) : setPublishing(true);

    try {
      // Sirf selected fields, lekin orderedFields wali tarteeb ke sath
      const fieldsInOrder = orderedFields
        .filter((f) => selectedFields.includes(f._id))
        .map((f) => f._id);

      const res = await fetch("/api/surveys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title, description, folderId,
          masterFields, fields: fieldsInOrder, status,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Survey save nahi hua");
        setSaving(false); setPublishing(false);
        return;
      }
      router.push("/surveys");
    } catch (err) {
      setError("Kuch masla aaya, dobara koshish karein");
      setSaving(false); setPublishing(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-xl">
        <h1 className="text-lg font-semibold text-gray-900 sm:text-xl">
          Naya survey banayein
        </h1>

        <div className="mt-6 flex flex-col gap-4">
          <div className="rounded-lg border border-gray-200 bg-white p-4 sm:p-5">
            <p className="mb-3 text-sm font-medium text-gray-500">1. Buniyadi maloomat</p>
            <label className="block text-sm font-medium text-gray-700">Survey ka naam</label>
            <input
              type="text" value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="jaise: Feeder Maintenance Survey"
              className="mt-1.5 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
            <label className="mt-4 block text-sm font-medium text-gray-700">Tafseel (optional)</label>
            <textarea
              value={description} onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="mt-1.5 w-full resize-none rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="rounded-lg border border-gray-200 bg-white p-4 sm:p-5">
            <p className="mb-3 text-sm font-medium text-gray-500">2. Folder link karein</p>
            <select
              value={folderId} onChange={(e) => setFolderId(e.target.value)}
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            >
              <option value="">-- Folder select karein --</option>
              {folders.map((f) => (
                <option key={f._id} value={f._id}>
                  {f.name} {f.dtsLinked ? "(DTS linked)" : ""}
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-lg border border-gray-200 bg-white p-4 sm:p-5">
            <p className="mb-3 text-sm font-medium text-gray-500">3. Master data se kaunse fields dikhayein?</p>
            <div className="grid grid-cols-2 gap-2">
              {MASTER_FIELDS.map((f) => (
                <label key={f.key} className={`flex items-center gap-2 rounded-md p-2 text-sm ${f.locked ? "text-gray-500" : "text-gray-700"}`}>
                  <input
                    type="checkbox"
                    checked={masterFields.includes(f.key)}
                    onChange={() => !f.locked && toggleMasterField(f.key)}
                    disabled={f.locked}
                    className="h-4 w-4"
                  />
                  {f.label}
                  {f.locked && <span className="text-xs text-gray-400">(default)</span>}
                </label>
              ))}
            </div>
          </div>

          {orderedFields.length > 0 && (
            <div className="rounded-lg border border-gray-200 bg-white p-4 sm:p-5">
              <p className="mb-1 text-sm font-medium text-gray-500">4. Is survey me kaunse fields shamil karein?</p>
              <p className="mb-3 text-xs text-gray-400">
                Row ko drag kar ke ya arrows se fields ki tarteeb (order) set karein —
                survey me isi order me dikhengi
              </p>
              <div className="flex flex-col gap-2">
                {orderedFields.map((field, index) => (
                  <div
                    key={field._id}
                    draggable
                    onDragStart={() => handleDragStart(index)}
                    onDragOver={handleDragOver}
                    onDrop={() => handleDrop(index)}
                    className={`flex items-center gap-2 rounded-md border p-2 text-sm text-gray-700 ${
                      dragIndex === index
                        ? "border-blue-300 bg-blue-50"
                        : "border-gray-100"
                    }`}
                  >
                    {/* Drag handle */}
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

                    <span className="text-xs text-gray-400">
                      {field.type}{field.required ? " • zaroori" : ""}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex gap-3">
            <button
              onClick={() => handleSave("draft")}
              disabled={saving || publishing}
              className="flex-1 rounded-md border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 disabled:opacity-50"
            >
              {saving ? "Save ho raha hai..." : "Draft save karein"}
            </button>
            <button
              onClick={() => handleSave("active")}
              disabled={saving || publishing}
              className="flex-1 rounded-md bg-blue-600 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
            >
              {publishing ? "Publish ho raha hai..." : "Publish karein"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
