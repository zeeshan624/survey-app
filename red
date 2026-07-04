3 files add kr ho is me mention kronga 

api/ respnses /id route.ts  ye new fiel hai 
mdels ke andar survey respnses  code update
api/respnses reoutes.ts code update

survey/id/response page.tsx ka old code neche hai 

"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

type SurveyField = {
  _id: string;
  key: string;
  label: string;
  type: string;
  conditional?: {
    enabled: boolean;
    triggerOn?: string;
    followUp?: { key: string; label: string };
  };
};

type Survey = {
  _id: string;
  title: string;
  masterFields: string[];
  fields: SurveyField[];
};

type Response = {
  _id: string;
  dts_id: string;
  responses: Record<string, any>;
  createdAt: string;
  updatedAt: string;
};

const MASTER_LABELS: Record<string, string> = {
  dts_id: "DTS ID",
  dts_name: "DTS Name",
  feeder_id: "Feeder ID",
  feeder_name: "Feeder Name",
  rating: "CT Meter",
  type: "Type",
};

type Column = {
  uniqueKey: string; // React list key ke liye - hamesha unique
  dataKey: string; // asal data fetch karne ke liye (backend field.key)
  label: string;
  isImage: boolean;
};

export default function ResponsesPage() {
  const { id } = useParams<{ id: string }>();

  const [survey, setSurvey] = useState<Survey | null>(null);
  const [responses, setResponses] = useState<Response[]>([]);
  const [masterMap, setMasterMap] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [imageModal, setImageModal] = useState<{
    url: string;
    label: string;
  } | null>(null);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    async function load() {
      const [surveyRes, responsesRes] = await Promise.all([
        fetch(`/api/surveys/${id}`),
        fetch(`/api/responses?surveyId=${id}`),
      ]);
      const surveyData = await surveyRes.json();
      const responsesData = await responsesRes.json();

      setSurvey(surveyData.survey);
      setResponses(responsesData.responses || []);

      if (responsesData.responses?.length > 0) {
        const dtsIds = responsesData.responses.map((r: Response) => r.dts_id);
        const masterRes = await fetch(
          `/api/masterrecords/batch?ids=${dtsIds.join(",")}`
        );
        if (masterRes.ok) {
          const masterData = await masterRes.json();
          const map: Record<string, any> = {};
          masterData.records?.forEach((rec: any) => {
            map[rec.dts_id] = rec;
          });
          setMasterMap(map);
        }
      }
      setLoading(false);
    }
    load();
  }, [id]);

  // uniqueKey hamesha alag hoga (index se), chahe field.key kahin bhi duplicate ho jaye
  function getAllColumns(): Column[] {
    if (!survey) return [];
    const cols: Column[] = [];
    let idx = 0;

    survey.masterFields.forEach((key) => {
      cols.push({
        uniqueKey: `master-${idx++}`,
        dataKey: key,
        label: MASTER_LABELS[key] || key,
        isImage: false,
      });
    });

    survey.fields.forEach((field) => {
      cols.push({
        uniqueKey: `field-${idx++}`,
        dataKey: field.key,
        label: field.label,
        isImage: field.type === "image",
      });
      if (field.conditional?.enabled && field.conditional.followUp) {
        cols.push({
          uniqueKey: `field-${idx++}`,
          dataKey: field.conditional.followUp.key,
          label: field.conditional.followUp.label,
          isImage: false,
        });
      }
    });

    cols.push({
      uniqueKey: `meta-${idx++}`,
      dataKey: "__createdAt",
      label: "Submit date",
      isImage: false,
    });
    cols.push({
      uniqueKey: `meta-${idx++}`,
      dataKey: "__updatedAt",
      label: "Last update",
      isImage: false,
    });

    return cols;
  }

  function getCellValue(response: Response, dataKey: string): any {
    if (dataKey === "__createdAt")
      return new Date(response.createdAt).toLocaleString();
    if (dataKey === "__updatedAt")
      return new Date(response.updatedAt).toLocaleString();

    const masterFields = survey?.masterFields || [];
    if (masterFields.includes(dataKey)) {
      return masterMap[response.dts_id]?.[dataKey] || "—";
    }

    return response.responses?.[dataKey] ?? "—";
  }

  async function handleExport() {
    if (!survey || responses.length === 0) return;
    setExporting(true);

    try {
      const cols = getAllColumns();
      const headers = cols.map((c) => c.label).join(",");
      const rows = responses.map((resp) =>
        cols
          .map((col) => {
            const val = getCellValue(resp, col.dataKey);
            const str = String(val === "—" ? "" : val);
            return str.includes(",") || str.includes('"')
              ? `"${str.replace(/"/g, '""')}"`
              : str;
          })
          .join(",")
      );

      const csv = [headers, ...rows].join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${survey.title}-responses.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  }

  const columns = getAllColumns();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-gray-500">Load ho raha hai...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-full">

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold text-gray-900 sm:text-xl">
              {survey?.title}
            </h1>
            <p className="mt-0.5 text-sm text-gray-500">
              {responses.length} responses
            </p>
          </div>
          <button
            onClick={handleExport}
            disabled={exporting || responses.length === 0}
            className="rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {exporting ? "Export ho raha hai..." : "CSV Export karein"}
          </button>
        </div>

        {responses.length === 0 && (
          <p className="mt-8 text-sm text-gray-500">
            Abhi tak koi response nahi aaya.
          </p>
        )}

        {responses.length > 0 && (
          <div className="mt-6 overflow-x-auto rounded-lg border border-gray-200 bg-white">
            <table className="min-w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  {columns.map((col) => (
                    <th
                      key={col.uniqueKey}
                      className="whitespace-nowrap px-4 py-3 text-left text-xs font-medium text-gray-500"
                    >
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {responses.map((resp) => (
                  <tr key={resp._id} className="hover:bg-gray-50">
                    {columns.map((col) => {
                      const val = getCellValue(resp, col.dataKey);
                      const isImage = col.isImage && val && val !== "—";

                      return (
                        <td
                          key={col.uniqueKey}
                          className="whitespace-nowrap px-4 py-3 text-gray-700"
                        >
                          {isImage ? (
                            <button
                              onClick={() =>
                                setImageModal({ url: val, label: col.label })
                              }
                              className="flex items-center gap-1 text-blue-600 underline"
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
                                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                                />
                              </svg>
                              Image dekhein
                            </button>
                          ) : (
                            <span>{String(val)}</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>

      {imageModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4"
          onClick={() => setImageModal(null)}
        >
          <div
            className="relative w-full max-w-lg rounded-lg bg-white p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-medium text-gray-700">
                {imageModal.label}
              </p>
              <button
                onClick={() => setImageModal(null)}
                className="rounded-md p-1 text-gray-400 hover:text-gray-600"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <img
              src={imageModal.url}
              alt={imageModal.label}
              className="w-full rounded-md object-contain"
              style={{ maxHeight: "70vh" }}
            />

             <a href={imageModal.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 block text-center text-xs text-blue-600 underline"
            >
              Naye tab me kholein
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
