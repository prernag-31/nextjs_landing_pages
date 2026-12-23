// Container IDs are public configuration; never put provider credentials here.
export const gtmBootstrap = {
 external: true,
 src: null,
 body: "(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','__GTM_ID__');"
};
export function runtimeScriptsFor(metadata,values,site) {
  const candidate=String(site.gtmId||'').trim();
  const gtmId=/^GTM-[A-Z0-9]+$/.test(candidate)?candidate:'';
  const configured=value=>value && !['abc','xyz','https://xyz'].includes(value);
  return metadata.scripts.filter(script=>{
    if(!script.external)return true;
    const body=script.body||'';
    if(body.includes('__GTM_ID__'))return site.enableGtm===true && Boolean(gtmId);
    return site.enableTracking && configured(script.src?site.chatWidgetScriptUrl:
      body.includes('Tawk_API')?site.tawkScriptUrl:body.includes('bat.bing.net')?site.bingId:'');
  }).map(script=>({
    src:script.src?(script.external?site.chatWidgetScriptUrl:script.src):null,
    body:(script.body||'').replaceAll('__GTM_ID__',gtmId)
      .replaceAll('__BING_ID__',site.bingId).replaceAll('__TAWK_URL__',site.tawkScriptUrl)
      .replaceAll('__EMAIL_HASH__',values.EMAIL_HASH).replaceAll('__PHONE_HASH__',values.PHONE_HASH),
  }));
}
