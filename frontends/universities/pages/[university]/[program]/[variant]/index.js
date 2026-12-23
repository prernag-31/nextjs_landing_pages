import {
  campaignForParams,
  landingPaths,
  pageData,
  publicValues,
} from "../../../../lib/pages.mjs";
import UniversityPage from "../../../../components/UniversityPage.jsx";
export const getStaticPaths = async () => ({
  paths: landingPaths(),
  fallback: false,
});
export async function getStaticProps({ params }) {
  const match = campaignForParams(params);
  if (!match) return { notFound: true };
  const [campaignId, campaign] = match;
  return {
    props: {
      campaignId,
      campaign,
      page: await pageData(campaignId, campaign),
      values: publicValues,
      thankyou: false,
      submitted: false,
      needsPageContext: true,
    },
    revalidate: 300,
  };
}
export default UniversityPage;
