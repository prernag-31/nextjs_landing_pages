import { staticPageProps } from "../lib/template";
import TemplatePage from "../components/page/TemplatePage.mjs";
import sections from "../content/index-runtime-sections.json";
import nativeContent from "../content/native-page.json";
import { createNativeSections } from "../components/page/NativeSections.mjs";
const nativeComponents = createNativeSections(nativeContent, "landing");
export const getStaticProps = () => staticPageProps();
export default function Landing({ markupValues }) {
  return (
    <TemplatePage
      sections={sections}
      values={markupValues}
      components={nativeComponents}
    />
  );
}
