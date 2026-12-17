
import * as rootParams from "next/root-params";
import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { routing } from "./routing";

import en from "../../messages/en.json";
import vi from "../../messages/vi.json";

export default getRequestConfig(async ({ locale }) => {
    if (!locale) {
        const paramValue = await rootParams.locale();

        if (hasLocale(routing.locales, paramValue)) {
            locale = paramValue;
        } else {
            notFound();
        }
    }

    return {
        locale,
        messages: locale === "vi" ? vi : en,
    };
});
