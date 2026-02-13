"use client";

import { useMemo, useState } from "react";
import { useDictionary } from "@/i18n/use-dictionary";
import { useUsersTableQuery } from "@/src/features/users/hooks/use-users-table-query";

const PAGE_SIZE = 8;

export default function UsersTable() {
  const t = useDictionary("usersTable");
  const [pageNumber, setPageNumber] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState<string | undefined>(undefined);

  const params = useMemo(
    () => ({
      pageNumber,
      pageSize: PAGE_SIZE,
      search
    }),
    [pageNumber, search]
  );

  const { data, isPending, isFetching, isError, refetch, invalidate } = useUsersTableQuery(params);

  const totalPages = data ? Math.max(1, Math.ceil(data.totalCount / Math.max(data.pageSize, 1))) : 1;

  const canGoPrev = pageNumber > 1;
  const canGoNext = data ? pageNumber < totalPages : false;

  function applySearch() {
    setPageNumber(1);
    const nextSearch = searchInput.trim();
    setSearch(nextSearch.length > 0 ? nextSearch : undefined);
  }

  return (
    <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-end gap-2">
        <label className="flex min-w-64 flex-col gap-1 text-sm text-gray-700">
          <span className="font-medium">{t("search")}</span>
          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder={t("searchPlaceholder")}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm outline-none transition focus:border-gray-500"
          />
        </label>
        <button
          type="button"
          onClick={applySearch}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50"
        >
          {t("apply")}
        </button>
        <button
          type="button"
          onClick={() => void refetch()}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50"
        >
          {t("refetch")}
        </button>
        <button
          type="button"
          onClick={() => void invalidate()}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50"
        >
          {t("invalidateCache")}
        </button>
        {isFetching ? <p className="text-xs text-gray-500">{t("refreshing")}</p> : null}
      </div>

      {isPending ? <p className="text-sm text-gray-600">{t("loading")}</p> : null}

      {isError ? <p className="text-sm text-red-600">{t("error")}</p> : null}

      {data ? (
        <>
          <div className="overflow-x-auto rounded-lg border border-gray-200">
            <table className="min-w-full border-collapse bg-white text-sm">
              <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-3 py-2">{t("id")}</th>
                  <th className="px-3 py-2">{t("name")}</th>
                  <th className="px-3 py-2">{t("email")}</th>
                </tr>
              </thead>
              <tbody>
                {data.items.length === 0 ? (
                  <tr>
                    <td className="px-3 py-4 text-gray-500" colSpan={3}>
                      {t("noUsers")}
                    </td>
                  </tr>
                ) : (
                  data.items.map((user) => (
                    <tr key={user.id} className="border-t border-gray-200">
                      <td className="px-3 py-2 text-gray-700">{user.id}</td>
                      <td className="px-3 py-2 font-medium text-gray-900">{user.name}</td>
                      <td className="px-3 py-2 text-gray-700">{user.email}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between gap-4 text-sm">
            <p className="text-gray-600">
              {t("pageSummary", {
                pageNumber: data.pageNumber,
                totalPages,
                totalCount: data.totalCount
              })}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPageNumber((prev) => Math.max(1, prev - 1))}
                disabled={!canGoPrev}
                className="rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {t("prev")}
              </button>
              <button
                type="button"
                onClick={() => setPageNumber((prev) => prev + 1)}
                disabled={!canGoNext}
                className="rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {t("next")}
              </button>
            </div>
          </div>
        </>
      ) : null}
    </section>
  );
}

