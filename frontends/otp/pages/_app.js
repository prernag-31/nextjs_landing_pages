import "../styles/native-components.css";
import '../../shared/followup.css';
import PageHead from "../components/page/PageHead";
import LegacyScripts from "../components/runtime/LegacyScripts";
import SessionPage from "../components/runtime/SessionPage";
export default function App({ Component, pageProps }) {
  return (
    <>
      <PageHead title={pageProps.pageTitle} />
      {pageProps.needsPageContext ? (
        <SessionPage Component={Component} pageProps={pageProps} />
      ) : (
        <>
          <Component {...pageProps} />
          <LegacyScripts scripts={pageProps.runtimeScripts} />
        </>
      )}
    </>
  );
}
