"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

type Field = {
  _id: string;
  label: string;
  key: string;
  type: string;
  required: boolean;
  conditional?: {
    enabled: boolean;
    triggerOn?: "yes" | "no";
    followUp?: { label: string; type: string };
  };
};

const TYPE_LABELS: Record<string, string> = {
  text: "Text",
  number: "Number",
  image: "Image",
  select: "Select",
  date: "Date",
  yesno: "Yes/No",
  location: "Location (GPS)",
};

export default function FolderFieldsPage() {
  const { folderId } = useParams<{ folderId: string }>();
  const [fields, setFields] = useState<Field[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/fields?folderId=${folderId}`)
      .then((res) => res.json())
      .then((data) => {
        setFields(data.fields || []);
        setLoading(false);
      });
  }, [folderId]);

  async function handleDelete(id: string) {
    if (
      !confirm(
        "Ye field delete karna chahte hain? Agar ye field kisi survey me use ho rahi hai to wahan bhi hat jayegi."
      )
    )
      return;
    await fetch(`/api/fields/${id}`, { method: "DELETE" });
    setFields((prev) => prev.filter((f) => f._id !== id));
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold text-gray-900 sm:text-xl">
            Folder ke fields
          </h1>
          <Link
            href={`/folders/${folderId}/fields/new`}
            className="rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white"
          >
            + Naya field
          </Link>
        </div>

        {loading && (
          <p className="mt-6 text-sm text-gray-500">Load ho raha hai...</p>
        )}

        {!loading && fields.length === 0 && (
          <p className="mt-6 text-sm text-gray-500">
            Abhi tak koi field nahi bana.
          </p>
        )}

        <div className="mt-6 flex flex-col gap-3">
          {fields.map((field) => (
            <div
              key={field._id}
              className="rounded-lg border border-gray-200 bg-white p-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">{field.label}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
                      {TYPE_LABELS[field.type] || field.type}
                    </span>
                    {field.required && (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-700">
                        Zaroori
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Link
                    href={`/folders/${folderId}/fields/${field._id}/edit`}
                    className="text-sm text-blue-600"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(field._id)}
                    className="text-sm text-red-600"
                  >
                    Delete
                  </button>
                </div>
              </div>

              {field.conditional?.enabled && (
                <div className="mt-3 border-l-2 border-blue-200 pl-3 text-xs text-gray-500">
                  Jab jawab{" "}
                  <span className="font-medium">
                    {field.conditional.triggerOn === "yes" ? "Yes" : "No"}
                  </span>{" "}
                  ho to khulega:{" "}
                  <span className="font-medium text-gray-700">
                    {field.conditional.followUp?.label}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
