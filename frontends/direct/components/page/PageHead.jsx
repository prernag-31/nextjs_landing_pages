import Head from "next/head";
export default function PageHead({
  title = "Amrita University Online MBA | Amrita Vishwa Vidyapeetham Accredited MBA",
}) {
  return (
    <Head>
      <title>{title}</title>
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    </Head>
  );
}
