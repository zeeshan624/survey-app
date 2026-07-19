"use client";

import { useState, useRef } from "react";

type JobStatus = {
  status: "pending" | "processing" | "done" | "failed";
  totalRows: number;
  processedRows: number;
  errors: string[];
  fileName: string;
};

export default function ImportPage() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [job, setJob] = useState<JobStatus | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0];
    if (selected) setFile(selected);
    setErrorMsg("");
  }

  async function handleUpload() {
    if (!file) return;
    setUploading(true);
    setErrorMsg("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/import", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || "Upload fail hua");
        setUploading(false);
        return;
      }

      pollStatus(data.jobId);
    } catch (err) {
      setErrorMsg("Upload me masla aaya, dobara koshish karein");
      setUploading(false);
    }
  }

  function pollStatus(jobId: string) {
    pollRef.current = setInterval(async () => {
      const res = await fetch(`/api/import/status/${jobId}`);
      const data = await res.json();
      setJob(data.job);

      if (data.job.status === "done" || data.job.status === "failed") {
        if (pollRef.current) clearInterval(pollRef.current);
        setUploading(false);
      }
    }, 1500);
  }

  const progressPercent =
    job && job.totalRows > 0
      ? Math.min(100, Math.round((job.processedRows / job.totalRows) * 100))
      : 0;

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-lg font-semibold text-gray-900 sm:text-xl">
          Excel data import karein
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          DTS ID, DTS name, Feeder ID, Feeder name, Rating, Type — in columns
          wali Excel file upload karein
        </p>

        <div className="mt-6 rounded-lg border border-gray-200 bg-white p-4 sm:p-6">
          <label
            htmlFor="excel-file"
            className="flex flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed border-gray-300 px-4 py-8 text-center cursor-pointer hover:border-gray-400"
          >
            <span className="text-sm font-medium text-gray-700">
              {file ? file.name : "Excel file (.xlsx) yahan select karein"}
            </span>
            {file && (
              <span className="text-xs text-gray-500">
                {(file.size / 1024 / 1024).toFixed(1)} MB
              </span>
            )}
            <input
              id="excel-file"
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileSelect}
              className="hidden"
            />
          </label>

          {errorMsg && (
            <p className="mt-3 text-sm text-red-600">{errorMsg}</p>
          )}

          <button
            onClick={handleUpload}
            disabled={!file || uploading}
            className="mt-4 w-full rounded-md bg-blue-600 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50 sm:w-auto"
          >
            {uploading ? "Process ho raha hai..." : "Upload aur Import karein"}
          </button>
        </div>

        {job && (
          <div className="mt-6 rounded-lg border border-gray-200 bg-white p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-900">
                {job.fileName}
              </p>
              <span
                className={`text-xs font-medium rounded-full px-2 py-1 ${
                  job.status === "done"
                    ? "bg-green-100 text-green-700"
                    : job.status === "failed"
                    ? "bg-red-100 text-red-700"
                    : "bg-blue-100 text-blue-700"
                }`}
              >
                {job.status === "pending" && "Shuru ho raha hai"}
                {job.status === "processing" && "Process ho raha hai"}
                {job.status === "done" && "Mukammal"}
                {job.status === "failed" && "Fail hua"}
              </span>
            </div>

            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full bg-blue-600 transition-all"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <p className="mt-2 text-xs text-gray-500">
              {job.processedRows} / {job.totalRows || "..."} rows process
              huin ({progressPercent}%)
            </p>

            {job.errors?.length > 0 && (
              <div className="mt-3 max-h-32 overflow-y-auto rounded-md bg-red-50 p-3">
                <p className="text-xs font-medium text-red-700">
                  {job.errors.length} warning(s):
                </p>
                <ul className="mt-1 space-y-1 text-xs text-red-600">
                  {job.errors.slice(0, 10).map((e, i) => (
                    <li key={i}>{e}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
