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

export default function HomePage() {
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/surveys")
      .then((res) => res.json())
      .then((data) => {
        // Sirf active/published surveys dikhayein - draft ya closed nahi
        const active = (data.surveys || []).filter(
          (s: Survey) => s.status === "active"
        );
        setSurveys(active);
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-xl font-semibold text-gray-900 sm:text-2xl">
          Surveys
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Neeche diye gaye survey ka link kholein aur form fill karein
        </p>

        {loading && (
          <p className="mt-6 text-sm text-gray-500">Load ho raha hai...</p>
        )}

        {!loading && surveys.length === 0 && (
          <p className="mt-6 text-sm text-gray-500">
            Filhaal koi survey active nahi hai.
          </p>
        )}

        <div className="mt-6 flex flex-col gap-3">
          {surveys.map((survey) => (
            <Link
              key={survey._id}
              href={`/survey/${survey._id}`}
              className="block rounded-lg border border-gray-200 bg-white p-4 transition-colors hover:border-blue-300 hover:bg-blue-50"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-medium text-gray-900">{survey.title}</p>
                  {survey.folderId && (
                    <p className="mt-0.5 text-xs text-gray-500">
                      {survey.folderId.name}
                    </p>
                  )}
                  {survey.description && (
                    <p className="mt-1 text-sm text-gray-500">
                      {survey.description}
                    </p>
                  )}
                </div>
                <svg
                  className="h-5 w-5 shrink-0 text-blue-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
