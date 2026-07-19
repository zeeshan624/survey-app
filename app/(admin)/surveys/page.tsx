"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Survey = {
  _id: string;
  title: string;
  description?: string;
  status: "draft" | "active" | "closed";
  folderId: { name: string } | null;
  createdAt: string;
};

const STATUS_STYLE: Record<string, string> = {
  draft: "bg-gray-100 text-gray-600",
  active: "bg-green-100 text-green-700",
  closed: "bg-red-100 text-red-600",
};

const STATUS_LABEL: Record<string, string> = {
  draft: "Draft",
  active: "Active",
  closed: "Band",
};

export default function SurveysPage() {
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/surveys")
      .then((res) => res.json())
      .then((data) => {
        setSurveys(data.surveys || []);
        setLoading(false);
      });
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("Ye survey delete karna chahte hain?")) return;
    await fetch(`/api/surveys/${id}`, { method: "DELETE" });
    setSurveys((prev) => prev.filter((s) => s._id !== id));
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold text-gray-900 sm:text-xl">
            Surveys
          </h1>
          <Link
            href="/surveys/new"
            className="rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white"
          >
            + Naya survey
          </Link>
        </div>

        {loading && (
          <p className="mt-6 text-sm text-gray-500">Load ho raha hai...</p>
        )}

        {!loading && surveys.length === 0 && (
          <p className="mt-6 text-sm text-gray-500">
            Abhi tak koi survey nahi bana.
          </p>
        )}

        <div className="mt-6 flex flex-col gap-3">
          {surveys.map((survey) => (
            <div
              key={survey._id}
              className="rounded-lg border border-gray-200 bg-white p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{survey.title}</p>
                  {survey.folderId && (
                    <p className="mt-0.5 text-xs text-gray-500">
                      Folder: {survey.folderId.name}
                    </p>
                  )}
                  {survey.description && (
                    <p className="mt-1 text-sm text-gray-500">
                      {survey.description}
                    </p>
                  )}
                </div>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
                    STATUS_STYLE[survey.status]
                  }`}
                >
                  {STATUS_LABEL[survey.status]}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Link
                  href={`/surveys/${survey._id}/edit`}
                  className="rounded-md bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-700"
                >
                  Edit
                </Link>
                <Link
                  href={`/surveys/${survey._id}/responses`}
                  className="rounded-md bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700"
                >
                  Data dekhein
                </Link>
                <Link
                  href={`/survey/${survey._id}`}
                  className="rounded-md bg-green-50 px-3 py-1.5 text-xs font-medium text-green-700"
                  target="_blank"
                >
                  Field staff link
                </Link>
                <button
                  onClick={() => handleDelete(survey._id)}
                  className="rounded-md bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
