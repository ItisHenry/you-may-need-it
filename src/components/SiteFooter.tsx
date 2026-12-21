
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import Image from "next/image";

export default function SiteFooter() {
    const t = useTranslations("footer");

    return (
        <footer className="mt-auto border-t border-slate-200 bg-white text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
            <div className="mx-auto grid max-w-6xl gap-8 px-6 py-10 sm:grid-cols-2">
                <div>
                    <Link href="/" className="inline-flex items-center">
                        <Image
                            src={`${process.env.NEXT_PUBLIC_BASE_PATH}/logo/logo-ngang-mau.svg`}
                            alt="You May Need It!"
                            width={222}
                            height={48}
                            className="h-auto w-[180px] dark:hidden"
                        />

                        <Image
                            src={`${process.env.NEXT_PUBLIC_BASE_PATH}/logo/logo-ngang-trang.svg`}
                            alt="You May Need It!"
                            width={222}
                            height={48}
                            className="hidden h-auto w-[180px] dark:block"
                        />
                    </Link>

                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                        {t("tagline")}
                    </p>

                    <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
                        {t("description")}
                    </p>

                    {/* Social Contact Links */}
                    <div className="mt-5 flex items-center gap-3">
                        <a
                            href="mailto:Henryvu4personal@outlook.com"
                            aria-label="Send an email"
                            title="Email"
                            className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:border-blue-500 hover:bg-blue-50 hover:text-blue-600 dark:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-blue-400"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                width="20"
                                height="20"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <rect x="3" y="5" width="18" height="14" rx="2" />
                                <path d="m3 7 9 6 9-6" />
                            </svg>
                        </a>

                        <a
                            href="https://x.com/Owlitshenry"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Visit my X profile"
                            title="X"
                            className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:border-blue-500 hover:bg-blue-50 hover:text-blue-600 dark:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-blue-400"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                width="19"
                                height="19"
                                fill="currentColor"
                                aria-hidden="true"
                            >
                                <path d="M18.901 1.153h3.68L14.54 10.07l9.45 12.777h-7.406l-5.8-7.584-6.637 7.584H.465l8.6-9.831L0 1.153h7.594l5.243 6.932zm-1.291 19.45h2.039L6.866 3.28H4.678z" />
                            </svg>
                        </a>
                    </div>

                    <p className="mt-2 text-xs text-slate-400">
                        {t("socialContact")}
                    </p>
                </div>

                <div className="sm:text-right">
                    <h3 className="font-semibold">{t("explore")}</h3>

                    <div className="mt-3 flex flex-col gap-2 text-sm text-slate-500 sm:items-end">
                        <Link href="/#tools" className="hover:text-blue-600">
                            {t("allTools")}
                        </Link>

                        <Link href="/privacy" className="hover:text-blue-600">
                            {t("privacy")}
                        </Link>

                        <Link href="/contact" className="hover:text-blue-600">
                            {t("contact")}
                        </Link>
                    </div>
                </div>
            </div>

            <div className="border-t border-slate-200 py-5 text-center text-xs text-slate-400 dark:border-slate-800">
                © 2026 You May Need It! {t("copyright")}
            </div>
        </footer>
    );
}
