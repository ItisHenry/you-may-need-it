
"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";

export default function LanguageSwitcher() {
    const locale = useLocale();
    const pathname = usePathname();
    const router = useRouter();

    function changeLanguage(nextLocale: "en" | "vi") {
        if (nextLocale === locale) return;

        router.replace(pathname, { locale: nextLocale });
    }

    return (
        <select
            value={locale}
            onChange={(event) =>
                changeLanguage(event.target.value as "en" | "vi")
            }
            aria-label="Select language"
            className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 outline-none transition hover:border-blue-500 focus:ring-2 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
            <option value="en">🇬🇧 English</option>
            <option value="vi">🇻🇳 Tiếng Việt</option>
        </select>
    );
}
