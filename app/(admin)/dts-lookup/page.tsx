"use client";

import { useState } from "react";

type ResponseField = {
  key: string;
  label: string;
  type: string;
  value: any;
};

type LookupItem = {
  responseId: string;
  surveyId: string;
  surveyTitle: string;
  folderName: string;
  status: "pending" | "completed";
  completionRemarks: string;
  updatedAt: string;
  responses: ResponseField[];
};

type MasterRecord = {
  dts_id: string;
  dts_name: string;
  feeder_id: string;
  feeder_name: string;
  rating: string;
  type: string;
};

export default function DtsLookupPage() {
  const [dtsId, setDtsId] = useState("");
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [masterRecord, setMasterRecord] = useState<MasterRecord | null>(null);
  const [items, setItems] = useState<LookupItem[]>([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!dtsId.trim()) return;

    setLoading(true);
    setSearched(true);
    try {
      const res = await fetch(
        `/api/dts-lookup?dts_id=${encodeURIComponent(dtsId.trim())}`
      );
      const data = await res.json();
      setMasterRecord(data.masterRecord);
      setItems(data.items || []);
      setPendingCount(data.pendingCount || 0);
      setCompletedCount(data.completedCount || 0);
    } finally {
      setLoading(false);
    }
  }

  function renderValue(field: ResponseField) {
    if (field.type === "image" && field.value) {
      return (
        <a
          href={field.value}
          target="_blank"
          rel="noreferrer"
          className="text-blue-600 underline"
        >
          Photo dekhein
        </a>
      );
    }
    if (field.type === "location" && field.value) {
      const [lat, lng] = String(field.value).split(",");
      return (
        <a
          href={`https://www.google.com/maps?q=${lat},${lng}`}
          target="_blank"
          rel="noreferrer"
          className="text-blue-600 underline"
        >
          📍 Map par dekhein
        </a>
      );
    }
    return String(field.value ?? "-");
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-lg font-semibold text-gray-900 sm:text-xl">
          DTS Lookup
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Kisi bhi DTS ID ka poora pending/completed kaam - saari surveys se -
          ek hi jagah dekhein.
        </p>

        <form onSubmit={handleSearch} className="mt-5 flex gap-2">
          <input
            type="text"
            value={dtsId}
            onChange={(e) => setDtsId(e.target.value)}
            placeholder="DTS ID likhein (jaise DTS-1042)"
            className="flex-1 rounded-md border border-gray-300 px-3 py-2.5 text-sm"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-md bg-blue-600 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
          >
            {loading ? "Dhoondh rahe hain..." : "Search"}
          </button>
        </form>

        {searched && !loading && masterRecord && (
          <div className="mt-5 rounded-lg border border-gray-200 bg-white p-4">
            <p className="text-sm font-medium text-gray-500">Master Record</p>
            <div className="mt-2 grid grid-cols-2 gap-2 text-sm text-gray-700 sm:grid-cols-4">
              <div>
                <p className="text-xs text-gray-400">DTS Name</p>
                <p>{masterRecord.dts_name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Feeder</p>
                <p>{masterRecord.feeder_name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Rating</p>
                <p>{masterRecord.rating}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Type</p>
                <p>{masterRecord.type}</p>
              </div>
            </div>
          </div>
        )}

        {searched && !loading && (
          <div className="mt-4 flex gap-3">
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-700">
              {pendingCount} Pending
            </span>
            <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
              {completedCount} Completed
            </span>
          </div>
        )}

        {searched && !loading && items.length === 0 && (
          <p className="mt-6 text-sm text-gray-500">
            Is DTS ID ke against koi survey data nahi mila.
          </p>
        )}

        <div className="mt-5 flex flex-col gap-3">
          {items.map((item) => (
            <div
              key={item.responseId}
              className={`rounded-lg border p-4 ${
                item.status === "pending"
                  ? "border-amber-200 bg-amber-50/40"
                  : "border-gray-200 bg-white"
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium text-gray-900">{item.surveyTitle}</p>
                  <p className="text-xs text-gray-500">{item.folderName}</p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    item.status === "pending"
                      ? "bg-amber-100 text-amber-700"
                      : "bg-green-100 text-green-700"
                  }`}
                >
                  {item.status === "pending" ? "Pending" : "Completed"}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {item.responses.map((field) => (
                  <div key={field.key} className="text-sm">
                    <span className="text-gray-500">{field.label}: </span>
                    <span className="text-gray-800">{renderValue(field)}</span>
                  </div>
                ))}
              </div>

              {item.completionRemarks && (
                <p className="mt-2 text-xs text-gray-500">
                  Remarks: {item.completionRemarks}
                </p>
              )}

              <p className="mt-2 text-xs text-gray-400">
                Last update: {new Date(item.updatedAt).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
