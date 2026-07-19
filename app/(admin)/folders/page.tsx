"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Folder = {
  _id: string;
  name: string;
  description?: string;
  dtsLinked: boolean;
  createdAt: string;
};

export default function FoldersPage() {
  const [folders, setFolders] = useState<Folder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/folders")
      .then((res) => res.json())
      .then((data) => {
        setFolders(data.folders || []);
        setLoading(false);
      });
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("Ye folder delete karna chahte hain? Is folder ke sab fields bhi delete ho jayenge.")) return;
    await fetch(`/api/folders/${id}`, { method: "DELETE" });
    setFolders((prev) => prev.filter((f) => f._id !== id));
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold text-gray-900 sm:text-xl">
            Folders
          </h1>
          <Link
            href="/folders/new"
            className="rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white"
          >
            + Naya folder
          </Link>
        </div>

        {loading && (
          <p className="mt-6 text-sm text-gray-500">Load ho raha hai...</p>
        )}

        {!loading && folders.length === 0 && (
          <p className="mt-6 text-sm text-gray-500">
            Abhi tak koi folder nahi bana.
          </p>
        )}

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {folders.map((folder) => (
            <div
              key={folder._id}
              className="rounded-lg border border-gray-200 bg-white p-4"
            >
              <div className="flex items-start justify-between">
                <p className="font-medium text-gray-900">{folder.name}</p>
                <div className="flex items-center gap-2">
                  {folder.dtsLinked && (
                    <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
                      DTS linked
                    </span>
                  )}
                  <button
                    onClick={() => handleDelete(folder._id)}
                    className="rounded-md p-1 text-red-500 hover:bg-red-50"
                    title="Delete folder"
                  >
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                  </button>
                </div>
              </div>

              {folder.description && (
                <p className="mt-1 text-sm text-gray-500">
                  {folder.description}
                </p>
              )}
              <p className="mt-2 text-xs text-gray-400">
                {new Date(folder.createdAt).toLocaleDateString()}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link
                  href={`/folders/${folder._id}/edit`}
                  className="rounded-md bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700"
                >
                  Edit
                </Link>
                <Link
                  href={`/folders/${folder._id}/fields`}
                  className="rounded-md bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-700"
                >
                  Fields dekhein
                </Link>
                <Link
                  href={`/folders/${folder._id}/fields/new`}
                  className="rounded-md bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700"
                >
                  + Field add karein
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}