import manifest from "../content/pages.json";
import landingMetadata from "../content/index.json";
import thankyouMetadata from "../content/thankyou.json";
import landingBody from "../content/index-body.json";
import thankyouBody from "../content/thankyou-body.json";
const title =
  "Amrita University Online MBA | Amrita Vishwa Vidyapeetham Accredited MBA";
// Register additional pages here; routes, document metadata and SSR use the same definition.
const definitions = {
  index: {
    route: manifest.index.route,
    title,
    metadata: landingMetadata,
    body: landingBody,
    consumeSubmittedLead: false,
  },
  thankyou: {
    route: manifest.thankyou.route,
    title,
    metadata: thankyouMetadata,
    body: thankyouBody,
    consumeSubmittedLead: true,
  },
};
export function getPageDefinition(key) {
  const definition = definitions[key];
  if (!definition) throw new Error("Unknown page definition");
  return definition;
}
export function getPageDefinitionForRoute(route) {
  return (
    Object.values(definitions).find((page) => page.route === route) ||
    definitions.index
  );
}
