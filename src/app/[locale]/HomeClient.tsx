
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { tools } from "@/registry/tools";
import {
  FileText,
  Image as ImageIcon,
  Type,
  Code2,
  QrCode,
  Calculator,
  Video,
  Search,
  Clapperboard,
} from "lucide-react";

function normalizeText(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .trim();
}

function matchesSearch(text: string, keyword: string) {
  const normalizedText = normalizeText(text);
  const searchWords = keyword.split(/\s+/).filter(Boolean);

  return searchWords.every((word) =>
    normalizedText.includes(word)
  );
}
const categories = [
  { icon: FileText, id: "pdf" },
  { icon: ImageIcon, id: "image" },
  { icon: Type, id: "text" },
  { icon: Code2, id: "developer" },
  { icon: QrCode, id: "qr" },
  { icon: Calculator, id: "calculator" },
  { icon: Video, id: "video" },
] as const;

export default function Home() {
  const [searchTerm, setSearchTerm] = useState("");
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [showSuggestions, setShowSuggestions] = useState(true);

  const router = useRouter();
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
        setSelectedIndex(-1);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const t = useTranslations("home");
  const common = useTranslations("common");
  const studioT = useTranslations("studios.media");
  const imageStudioT = useTranslations("studios.image");
  const pdfStudioT = useTranslations("studios.pdf");

  const keyword = normalizeText(searchTerm);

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
      matchesSearch(categoryName, keyword) ||
      matchesSearch(categoryDescription, keyword);

    const matchesTool = tools.some((tool) => {
      if (tool.category !== category.id) return false;

      const name = getToolName(tool.slug, tool.name);
      const description = getToolDescription(
        tool.slug,
        tool.description
      );

      return (
        matchesSearch(name, keyword) ||
        matchesSearch(description, keyword) ||
        matchesSearch(tool.name, keyword) ||
        matchesSearch(tool.description, keyword) ||
        tool.keywords.some((item) =>
          matchesSearch(item, keyword)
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
      matchesSearch(name, keyword) ||
      matchesSearch(description, keyword) ||
      matchesSearch(tool.name, keyword) ||
      matchesSearch(tool.description, keyword) ||
      matchesSearch(tool.category, keyword) ||
      tool.keywords.some((item) =>
        matchesSearch(item, keyword)
      )
    );
  });

  const suggestions = filteredTools
    .filter((tool) => tool.status === "active")
    .slice(0, 5);

  function handleSearchKeyDown(
    event: React.KeyboardEvent<HTMLInputElement>
  ) {
    if (event.key === "ArrowDown") {
      event.preventDefault();

      setShowSuggestions(true);
      setSelectedIndex((current) =>
        current < suggestions.length - 1 ? current + 1 : 0
      );
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();

      setSelectedIndex((current) =>
        current > 0 ? current - 1 : suggestions.length - 1
      );
    }

    if (event.key === "Escape") {
      setShowSuggestions(false);
      setSelectedIndex(-1);
    }

    if (event.key === "Enter" && selectedIndex >= 0) {
      event.preventDefault();

      const selectedTool = suggestions[selectedIndex];

      if (selectedTool) {
        router.push(`/tools/${selectedTool.slug}`);
      }
    }
  }

  return (
    <main className="flex-1 bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Hero */}
      <section
        ref={searchContainerRef}
        className="mx-auto max-w-4xl px-6 py-20 text-center"
      >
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
            <Search
              size={20}
              strokeWidth={2}
              className="shrink-0 text-slate-400"
              aria-hidden="true"
            />
          </span>

          <input
            type="text"
            value={searchTerm}
            onChange={(event) => {
              setSearchTerm(event.target.value);
              setSelectedIndex(-1);
              setShowSuggestions(true);
            }}
            onKeyDown={handleSearchKeyDown}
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
        {keyword !== "" && showSuggestions && suggestions.length > 0 && (
          <div className="mx-auto mt-2 max-w-xl overflow-hidden rounded-xl border border-slate-200 bg-white text-left shadow-lg dark:border-slate-700 dark:bg-slate-900">
            {suggestions.map((tool, index) => (
              <Link
                key={tool.id}
                onMouseEnter={() => setSelectedIndex(index)}
                href={`/tools/${tool.slug}`}
                className={`flex items-center gap-3 px-4 py-3 transition ${selectedIndex === index
                  ? "bg-slate-100 dark:bg-slate-800"
                  : "hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                  <tool.icon size={20} strokeWidth={1.8} aria-hidden="true" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                    {getToolName(tool.slug, tool.name)}
                  </p>

                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {getToolDescription(tool.slug, tool.description)}
                  </p>
                </div>

                <span className="text-xs text-slate-400">
                  {t(`categoriesList.${tool.category}`)}
                </span>
              </Link>
            ))}
          </div>
        )}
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
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                      <tool.icon size={22} strokeWidth={1.8} aria-hidden="true" />
                    </div>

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


      {/* Studios */}
      <section
        id="studios"
        className="mx-auto max-w-6xl px-6 pb-12"
      >
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t("studiosTitle")}
          </h2>

          <p className="mt-2 text-slate-600 dark:text-slate-400">
            {t("studiosDescription")}
          </p>
        </div>

        {/* Media Studio */}
        <Link
          href="/studios/media"
          className="flex flex-col gap-4 rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50 to-white p-6 transition hover:-translate-y-1 hover:shadow-lg dark:border-blue-900 dark:from-blue-950/40 dark:to-slate-900 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-300">
              <Clapperboard size={30} strokeWidth={1.8} />
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {studioT("title")}
              </h3>

              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                {studioT("description")}
              </p>
            </div>
          </div>

          <span className="whitespace-nowrap rounded-lg bg-blue-600 px-5 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-blue-700">
            {t("openStudio")} →
          </span>
        </Link>

        {/* Image Studio */}
        <Link
          href="/studios/image"
          className="mt-4 flex flex-col gap-4 rounded-2xl border border-purple-200 bg-gradient-to-r from-purple-50 to-white p-6 transition hover:-translate-y-1 hover:shadow-lg dark:border-purple-900 dark:from-purple-950/40 dark:to-slate-900 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-purple-600 dark:bg-purple-900 dark:text-purple-300">
              <ImageIcon size={30} strokeWidth={1.8} />
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {imageStudioT("title")}
              </h3>

              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                {imageStudioT("description")}
              </p>
            </div>
          </div>

          <span className="whitespace-nowrap rounded-lg bg-purple-600 px-5 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-purple-700">
            Open Studio →
          </span>
        </Link>

        {/* PDF Studio */}
        <Link
          href="/studios/pdf"
          className="mt-4 flex flex-col gap-4 rounded-2xl border border-red-200 bg-gradient-to-r from-red-50 to-white p-6 transition hover:-translate-y-1 hover:shadow-lg dark:border-red-900 dark:from-red-950/40 dark:to-slate-900 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-300">
              <FileText size={30} strokeWidth={1.8} />
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {pdfStudioT("title")}
              </h3>

              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                {pdfStudioT("description")}
              </p>
            </div>
          </div>

          <span className="whitespace-nowrap rounded-lg bg-red-600 px-5 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-red-700">
            Open Studio →
          </span>
        </Link>
      </section>

      {/* Tools */}
      <section
        id="tools"
        className="mx-auto max-w-6xl px-6 pb-20"
      >
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {t("toolsTitle")}
          </h2>

          <p className="mt-2 text-slate-600 dark:text-slate-400">
            {t("toolsDescription")}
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

            return (
              <Link
                key={category.id}
                href={`/tools/category/${category.id}`}
                className="block rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 transition hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-700"
              >
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                  <category.icon
                    size={26}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                </div>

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
