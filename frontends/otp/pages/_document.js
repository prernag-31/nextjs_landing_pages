import Document, { Html, Head, Main, NextScript } from "next/document";
import parse from "html-react-parser";
import { getPageDefinitionForRoute } from "../lib/page-registry";
export default class SiteDocument extends Document {
  static async getInitialProps(ctx) {
    return {
      ...(await Document.getInitialProps(ctx)),
      template: getPageDefinitionForRoute(ctx.pathname).metadata,
    };
  }
  render() {
    const t = this.props.template;
    const head = t.head
      .replace(/<title[^>]*>[\s\S]*?<\/title>/gi, "")
      .replace(/<meta[^>]*name=["']viewport["'][^>]*>/gi, "");
    return (
      <Html lang="en">
        <Head>{parse(head)}</Head>
        <body className={t.bodyClass}>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}
