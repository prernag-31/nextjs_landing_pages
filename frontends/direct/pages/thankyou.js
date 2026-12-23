import { pageProps } from "../lib/template";
import TemplatePage from "../components/page/TemplatePage.mjs";
import sections from "../content/thankyou-runtime-sections.json";
import nativeContent from "../content/native-page.json";
import { createNativeSections } from "../components/page/NativeSections.mjs";
import FollowupForms from '../../shared/FollowupForms.jsx';
import {campaignDefinitions} from '../../../contracts/campaigns.mjs';
const nativeComponents = createNativeSections(nativeContent, "thankyou");
export const getServerSideProps = (ctx) => pageProps(ctx, "thankyou");
export default function ThankYou({ markupValues, submitted }) {
  return (
    <><TemplatePage
      sections={sections}
      values={markupValues}
      components={nativeComponents}
    /><FollowupForms csrf={markupValues.CSRF} submitted={submitted} university="Amrita University" preset={campaignDefinitions['mba-direct'].profilePreset}/></>
  );
}
