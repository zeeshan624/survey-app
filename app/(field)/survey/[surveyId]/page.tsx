"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

type MasterRecord = {
  dts_id: string;
  dts_name: string;
  feeder_id: string;
  feeder_name: string;
  rating?: string;
  type?: string;
};

type Survey = {
  _id: string;
  title: string;
  folderId: { dtsLinked: boolean };
};

export default function SurveyDtsSearchPage() {
  const { surveyId } = useParams<{ surveyId: string }>();
  const router = useRouter();

  const [survey, setSurvey] = useState<Survey | null>(null);
  const [dtsId, setDtsId] = useState("");
  const [searching, setSearching] = useState(false);
  const [result, setResult] = useState<MasterRecord | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/surveys/${surveyId}`)
      .then((res) => res.json())
      .then((data) => {
        setSurvey(data.survey);
        // Agar DTS linked nahi to seedha no-dts form par bhej do
        if (data.survey && !data.survey.folderId?.dtsLinked) {
          router.replace(`/survey/${surveyId}/no-dts`);
        }
      });
  }, [surveyId, router]);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!dtsId.trim()) return;

    setSearching(true);
    setNotFound(false);
    setResult(null);
    setError("");

    try {
      const res = await fetch(
        `/api/masterrecords/search?dts_id=${encodeURIComponent(dtsId.trim())}`
      );
      const data = await res.json();

      if (!res.ok || !data.record) {
        setNotFound(true);
      } else {
        setResult(data.record);
      }
    } catch {
      setError("Kuch masla aaya, dobara koshish karein");
    } finally {
      setSearching(false);
    }
  }

  function handleProceed() {
    if (!result) return;
    router.push(`/survey/${surveyId}/${result.dts_id}`);
  }

  if (!survey) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-gray-500">Load ho raha hai...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-md">
        <h1 className="text-lg font-semibold text-gray-900">
          DTS ID darj karein
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Survey shuru karne ke liye apna DTS ID likhein
        </p>

        <form onSubmit={handleSearch} className="mt-6 flex gap-2">
          <input
            type="text"
            value={dtsId}
            onChange={(e) => setDtsId(e.target.value)}
            placeholder="DTS ID likhein..."
            className="flex-1 rounded-md border border-gray-300 px-3 py-2.5 text-sm"
          />
          <button
            type="submit"
            disabled={searching || !dtsId.trim()}
            className="rounded-md bg-blue-600 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
          >
            {searching ? "Dhoondh raha hai..." : "Talash karein"}
          </button>
        </form>

        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

        {notFound && (
          <div className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-700">
            Ye DTS ID system me nahi mila. Dobara check karein.
          </div>
        )}

        {result && (
          <div className="mt-4 rounded-lg border border-gray-200 bg-white p-4">
            <p className="mb-3 text-xs font-medium text-gray-500">
              Ye record mila — confirm karein:
            </p>
            <table className="w-full text-sm">
              <tbody>
                <tr>
                  <td className="py-1 text-gray-500">DTS ID</td>
                  <td className="py-1 text-right font-medium">{result.dts_id}</td>
                </tr>
                <tr>
                  <td className="py-1 text-gray-500">DTS Name</td>
                  <td className="py-1 text-right font-medium">{result.dts_name}</td>
                </tr>
                <tr>
                  <td className="py-1 text-gray-500">Feeder ID</td>
                  <td className="py-1 text-right font-medium">{result.feeder_id}</td>
                </tr>
                <tr>
                  <td className="py-1 text-gray-500">Feeder Name</td>
                  <td className="py-1 text-right font-medium">{result.feeder_name}</td>
                </tr>
                {result.rating && (
                  <tr>
                    <td className="py-1 text-gray-500">Rating</td>
                    <td className="py-1 text-right font-medium">{result.rating}</td>
                  </tr>
                )}
              </tbody>
            </table>
            <button
              onClick={handleProceed}
              className="mt-4 w-full rounded-md bg-blue-600 px-4 py-2.5 text-sm font-medium text-white"
            >
              Survey shuru karein →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}