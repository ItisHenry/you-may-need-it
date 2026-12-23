
import { Link } from "@/i18n/navigation";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useTranslations } from "next-intl";
import Image from "next/image";

export default function SiteHeader() {
    const t = useTranslations("navigation");

    return (
        <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 text-slate-900 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95 dark:text-slate-100">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
                <Link href="/" className="flex items-center">
                    {/* Logo dành cho Light Mode */}
                    <Image
                        src={`${process.env.NEXT_PUBLIC_BASE_PATH}/logo/logo-ngang-mau.svg`}
                        alt="You May Need It!"
                        width={222}
                        height={48}
                        priority
                        className="h-auto w-[180px] sm:w-[200px] dark:hidden"
                    />

                    {/* Logo dành cho Dark Mode */}
                    <Image
                        src={`${process.env.NEXT_PUBLIC_BASE_PATH}/logo/logo-ngang-trang.svg`}
                        alt="You May Need It!"
                        width={222}
                        height={48}
                        priority
                        className="hidden h-auto w-[180px] sm:w-[200px] dark:block"
                    />
                </Link>

                <nav className="flex items-center gap-5 text-sm font-medium">
                    <Link href="/#tools" className="hover:text-blue-600 dark:hover:text-blue-400">
                        {t("tools")}
                    </Link>

                    <Link href="/about" className="hover:text-blue-600 dark:hover:text-blue-400">
                        {t("about")}
                    </Link>
                    <Link
                        href="/workspace"
                        className="hover:text-blue-600 dark:hover:text-blue-400"
                    >
                        Workspace
                    </Link>

                    <Link href="/#support" className="hover:text-blue-600 dark:hover:text-blue-400">
                        {t("support")}
                    </Link>

                    <LanguageSwitcher />
                </nav>
            </div>
        </header>
    );
}
