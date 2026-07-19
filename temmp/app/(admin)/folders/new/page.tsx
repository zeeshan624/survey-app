"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NewFolderPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [dtsLinked, setDtsLinked] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Folder ka naam zaroori hai");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/folders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description, dtsLinked }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Folder save nahi hua");
        setSaving(false);
        return;
      }

      router.push("/folders");
    } catch (err) {
      setError("Kuch masla aaya, dobara koshish karein");
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-xl">
        <h1 className="text-lg font-semibold text-gray-900 sm:text-xl">
          Naya folder banayein
        </h1>

        <form
          onSubmit={handleSubmit}
          className="mt-6 rounded-lg border border-gray-200 bg-white p-4 sm:p-6"
        >
          <label className="block text-sm font-medium text-gray-700">
            Folder ka naam
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="jaise: Folder 1 - Feeder data"
            className="mt-1.5 w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          />

          <label className="mt-4 block text-sm font-medium text-gray-700">
            Tafseel (optional)
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="mt-1.5 w-full resize-none rounded-md border border-gray-300 px-3 py-2 text-sm"
          />

          <div className="mt-4 flex items-start gap-3 rounded-md bg-blue-50 p-3">
            <input
              type="checkbox"
              id="dtsLinked"
              checked={dtsLinked}
              onChange={(e) => setDtsLinked(e.target.checked)}
              className="mt-0.5 h-4 w-4"
            />
            <label htmlFor="dtsLinked" className="text-sm">
              <span className="font-medium text-blue-900">
                DTS ID se data link karein
              </span>
              <p className="mt-0.5 text-blue-700">
                Check karne par is folder ke fields dts_id wale master
                record ke sath save honge, aur wahi data is folder me view
                hoga
              </p>
            </label>
          </div>

          {error && (
            <p className="mt-3 text-sm text-red-600">{error}</p>
          )}

          <div className="mt-5 flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-md bg-blue-600 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
            >
              {saving ? "Save ho raha hai..." : "Folder save karein"}
            </button>
            <button
              type="button"
              onClick={() => router.push("/folders")}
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