
"use client";

import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { tools } from "@/registry/tools";

const categories = [
  { icon: "📄", id: "pdf" },
  { icon: "🖼️", id: "image" },
  { icon: "📝", id: "text" },
  { icon: "💻", id: "developer" },
  { icon: "🔳", id: "qr" },
  { icon: "🧮", id: "calculator" },
  { icon: "🎬", id: "video" },
] as const;

export default function Home() {
  const [searchTerm, setSearchTerm] = useState("");

  const t = useTranslations("home");
  const common = useTranslations("common");

  const keyword = searchTerm.trim().toLowerCase();

  function getToolName(slug: string, fallback: string) {
    const key = `toolNames.${slug}`;
    return t.has(key) ? t(key) : fallback;
  }

  function getToolDescription(slug: string, fallback: string) {
    const key = `toolDescriptions.${slug}`;
    return t.has(key) ? t(key) : fallback;
  }

  const filteredCategories = categories.filter((category) => {
    const categoryName = t(`categoriesList.${category.id}`);
    const categoryDescription = t(
      `categoryDescriptions.${category.id}`
    );

    const matchesCategory =
      categoryName.toLowerCase().includes(keyword) ||
      categoryDescription.toLowerCase().includes(keyword);

    const matchesTool = tools.some((tool) => {
      if (tool.category !== category.id) return false;

      const name = getToolName(tool.slug, tool.name);
      const description = getToolDescription(
        tool.slug,
        tool.description
      );

      return (
        name.toLowerCase().includes(keyword) ||
        description.toLowerCase().includes(keyword) ||
        tool.name.toLowerCase().includes(keyword) ||
        tool.description.toLowerCase().includes(keyword) ||
        tool.keywords.some((item) =>
          item.toLowerCase().includes(keyword)
        )
      );
    });

    return matchesCategory || matchesTool;
  });

  const filteredTools = tools.filter((tool) => {
    const name = getToolName(tool.slug, tool.name);
    const description = getToolDescription(
      tool.slug,
      tool.description
    );

    return (
      name.toLowerCase().includes(keyword) ||
      description.toLowerCase().includes(keyword) ||
      tool.name.toLowerCase().includes(keyword) ||
      tool.description.toLowerCase().includes(keyword) ||
      tool.category.toLowerCase().includes(keyword) ||
      tool.keywords.some((item) =>
        item.toLowerCase().includes(keyword)
      )
    );
  });

  return (
    <main className="flex-1 bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Hero */}
      <section className="mx-auto max-w-4xl px-6 py-20 text-center">
        <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-blue-600 dark:text-blue-400">
          {t("eyebrow")}
        </p>

        <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-6xl">
          {t("heroLine1")}
          <br />
          {t("heroLine2")}
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600 dark:text-slate-400">
          {t("subtitle")}
        </p>

        {/* Search */}
        <div className="mx-auto mt-10 flex max-w-xl items-center rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-700 dark:bg-slate-900">
          <span className="mr-3" aria-hidden="true">
            🔍
          </span>

          <input
            type="text"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder={t("searchPlaceholder")}
            aria-label={t("searchPlaceholder")}
            className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 dark:text-slate-100 dark:placeholder:text-slate-500"
          />

          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              className="ml-3 whitespace-nowrap text-sm font-medium text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
            >
              {common("clear")}
            </button>
          )}
        </div>
      </section>

      {/* Search Results */}
      {keyword !== "" && (
        <section className="mx-auto max-w-6xl px-6 pb-10">
          <h2 className="mb-5 text-xl font-bold text-slate-900 dark:text-white">
            {t("searchResults")}
          </h2>

          {filteredTools.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredTools.map((tool) => (
                <Link
                  key={tool.id}
                  href={`/tools/${tool.slug}`}
                  className="block rounded-xl border border-slate-200 bg-white p-5 text-slate-900 transition hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-700"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{tool.icon}</span>

                    <h3 className="font-bold text-slate-900 dark:text-white">
                      {getToolName(tool.slug, tool.name)}
                    </h3>
                  </div>

                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                    {getToolDescription(tool.slug, tool.description)}
                  </p>

                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-xs capitalize text-slate-500 dark:text-slate-400">
                      {t(`categoriesList.${tool.category}`)}
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${tool.status === "active"
                        ? "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300"
                        : "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
                        }`}
                    >
                      {tool.status === "active"
                        ? common("available")
                        : common("comingSoon")}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center dark:border-slate-700 dark:bg-slate-900">
              <div className="text-4xl">🔎</div>

              <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
                {t("noResults")}
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
                {t("noResultsDescription")}
              </p>

              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="mt-5 rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                {t("clearSearch")}
              </button>
            </div>
          )}
        </section>
      )}

      {/* Categories */}
      <section
        id="tools"
        className="mx-auto max-w-6xl px-6 pb-20"
      >
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t("categories")}
          </h2>

          <p className="mt-2 text-slate-600 dark:text-slate-400">
            {t("categoryDescription")}
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCategories.map((category) => {
            const categoryTools = tools.filter(
              (tool) => tool.category === category.id
            );

            const activeTools = categoryTools.filter(
              (tool) => tool.status === "active"
            );

            const firstActiveTool = activeTools[0];

            return (
              <Link
                key={category.id}
                href={
                  firstActiveTool
                    ? `/tools/${firstActiveTool.slug}`
                    : "/#tools"
                }
                className="block rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 transition hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-700"
              >
                <div className="text-3xl">{category.icon}</div>

                <h3 className="mt-4 font-bold text-slate-900 dark:text-white">
                  {t(`categoriesList.${category.id}`)}
                </h3>

                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                  {t(`categoryDescriptions.${category.id}`)}
                </p>

                <p className="mt-3 text-xs font-medium text-blue-600 dark:text-blue-400">
                  {t("toolsAvailable", { count: activeTools.length })}
                </p>
              </Link>
            );
          })}
        </div>

        {filteredCategories.length === 0 && (
          <p className="py-10 text-center text-slate-500 dark:text-slate-400">
            {t("noCategories")}
          </p>
        )}
      </section>
    </main>
  );
}
