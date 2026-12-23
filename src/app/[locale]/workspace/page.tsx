
import { useTranslations } from "next-intl";

export default function WorkspacePage() {
    const t = useTranslations("Workspace");

    return (
        <main className="min-h-[70vh] flex flex-col items-center justify-center px-6 py-20 text-center">
            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-400">
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="40"
                    height="40"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                    <path d="M3 10h18" />
                </svg>
            </div>

            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-blue-400">
                {t("label")}
            </p>

            <h1 className="mb-4 text-4xl font-bold tracking-tight text-white sm:text-5xl">
                {t("title")}
            </h1>

            <p className="max-w-lg text-base leading-7 text-gray-400 sm:text-lg">
                {t("description")}
            </p>

            <div className="mt-8 rounded-full border border-blue-400/20 bg-blue-400/5 px-5 py-2 text-sm font-medium text-blue-300">
                {t("status")}
            </div>
        </main>
    );
}
