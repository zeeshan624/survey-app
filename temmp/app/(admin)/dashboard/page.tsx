"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function DashboardPage() {
  const [stats, setStats] = useState({
    folders: 0,
    surveys: 0,
    masterRecords: 0,
  });

  useEffect(() => {
    async function loadStats() {
      const [foldersRes, surveysRes, recordsRes] = await Promise.all([
        fetch("/api/folders"),
        fetch("/api/surveys"),
        fetch("/api/masterrecords"),
      ]);
      const [foldersData, surveysData, recordsData] = await Promise.all([
        foldersRes.json(),
        surveysRes.json(),
        recordsRes.json(),
      ]);

      setStats({
        folders: foldersData.folders?.length || 0,
        surveys: surveysData.surveys?.length || 0,
        masterRecords: recordsData.count || 0,
      });
    }
    loadStats();
  }, []);

  const QUICK_LINKS = [
    {
      href: "/import",
      label: "Excel Import",
      desc: "Master data upload karein",
      color: "bg-blue-50 text-blue-700",
    },
    {
      href: "/folders/new",
      label: "Naya Folder",
      desc: "Folder banayein",
      color: "bg-green-50 text-green-700",
    },
    {
      href: "/surveys/new",
      label: "Naya Survey",
      desc: "Survey banayein",
      color: "bg-purple-50 text-purple-700",
    },
    {
      href: "/surveys",
      label: "Sab Surveys",
      desc: "Responses dekhein",
      color: "bg-amber-50 text-amber-700",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-lg font-semibold text-gray-900 sm:text-xl">
          Dashboard
        </h1>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-gray-200 bg-white p-4">
            <p className="text-sm text-gray-500">Master Records</p>
            <p className="mt-1 text-2xl font-semibold text-gray-900">
              {stats.masterRecords}
            </p>
          </div>
          <div className="rounded-lg border border-gray-200 bg-white p-4">
            <p className="text-sm text-gray-500">Folders</p>
            <p className="mt-1 text-2xl font-semibold text-gray-900">
              {stats.folders}
            </p>
          </div>
          <div className="rounded-lg border border-gray-200 bg-white p-4">
            <p className="text-sm text-gray-500">Surveys</p>
            <p className="mt-1 text-2xl font-semibold text-gray-900">
              {stats.surveys}
            </p>
          </div>
        </div>

        <p className="mt-8 text-sm font-medium text-gray-500">Quick links</p>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {QUICK_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-lg p-4 ${link.color}`}
            >
              <p className="font-medium">{link.label}</p>
              <p className="mt-0.5 text-xs opacity-75">{link.desc}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}