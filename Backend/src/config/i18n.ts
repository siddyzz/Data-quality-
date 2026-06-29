import i18next from "i18next";
import Backend from "i18next-fs-backend";
import middleware from "i18next-http-middleware";
import path from "path";

/**
 * Language initialization
 */ 

i18next
  .use(Backend)
  .use(middleware.LanguageDetector)
  .init({
    fallbackLng: "ja", // Default to Japanese
    backend: {
      loadPath: path.join(__dirname, "../../locales/{{lng}}.json"),
    },
    detection: {
      order: ["querystring", "cookie", "header"],
      caches: ["cookie"],
    },
  });

export const i18nextMiddleware = middleware.handle(i18next);
export default i18next;
