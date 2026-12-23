import { createPageContextHandler } from "../../lib/page-context.mjs";
import body from "../../content/index-body.json";
export const config = { api: { bodyParser: { sizeLimit: "8kb" } } };
export default createPageContextHandler(body);
