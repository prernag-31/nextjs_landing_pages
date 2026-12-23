import { createElement as h, Fragment } from "react";
import Header from "../landing/Header.mjs";
import Hero from "../landing/Hero.mjs";
import Cards from "../landing/Cards.mjs";
import Forms from "../landing/Forms.mjs";
import FAQ from "../landing/FAQ.mjs";
import Footer from "../landing/Footer.mjs";

// Keep section positions and outer whitespace without adding layout wrappers.
export function createNativeSections(all, page = "landing") {
  const config = all[page];
  const wrap =
    (Component, content) =>
    ({ section, values }) =>
      h(
        Fragment,
        null,
        section.before,
        h(Component, { config: content, values, all }),
        section.after,
      );
  if (page === "thankyou")
    return { "site-header": wrap(Header, config["site-header"]) };
  return {
    "site-header": wrap(Header, config["site-header"]),
    hero: wrap(Hero, config.hero),
    faq: wrap(FAQ, config.faq),
    "seo-footer": wrap(Footer, config["seo-footer"]),
    ...Object.fromEntries(
      ["highlights", "careers", "pedagogy", "faculty"].map((key) => [
        key,
        wrap(Cards, config[key]),
      ]),
    ),
    ...Object.fromEntries(
      ["admission-dialog", "promotion-form", "promotion-dialog"].map((key) => [
        key,
        wrap(Forms, config[key]),
      ]),
    ),
  };
}
