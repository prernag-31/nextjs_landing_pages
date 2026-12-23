import {
  campaignForParams,
  pageData,
  sessionValues,
} from "../../../../lib/pages.mjs";
import { getSession, canViewThankyou, campaignSuccessEvent } from "../../../../lib/session.mjs";
import UniversityPage from "../../../../components/UniversityPage.jsx";
export async function getServerSideProps(ctx) {
  const match = campaignForParams(ctx.params);
  if (!match) return { notFound: true };
  const [campaignId, campaign] = match,
    session = getSession(ctx.req, ctx.res, campaignId, { commitImmediately: true });
  ctx.res.setHeader("Cache-Control", "private, no-store");
  ctx.res.setHeader("Vary", "Cookie");
  if (!canViewThankyou(session, campaign))
    return { redirect: { destination: campaign.path, permanent: false } };
  const protocol =
    ctx.req.headers["x-forwarded-proto"] === "https" ? "https" : "http";
  const values = sessionValues(
    `${protocol}://${ctx.req.headers.host}${ctx.resolvedUrl}`,
    session.csrf,
  );
  return {
    props: {
      campaignId,
      campaign,
      page: await pageData(campaignId, campaign, true, values),
      values,
      thankyou: true,
      submitted: !!session.submitted,
      successEvent: campaignSuccessEvent(session, campaign, campaignId),
    },
  };
}
export default UniversityPage;
