import {BlockList,isIP} from 'node:net';

export function normalizeIp(value) {
 if(typeof value!=='string'||value.length>64)return null;
 const ip=value.trim().toLowerCase().replace(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/,'$1');
 return /^[0-9a-f:.]+$/.test(ip)&&isIP(ip)?ip:null;
}
const privateIps=new BlockList();
for(const [ip,bits,type] of [['0.0.0.0',8,'ipv4'],['10.0.0.0',8,'ipv4'],['100.64.0.0',10,'ipv4'],['127.0.0.0',8,'ipv4'],['169.254.0.0',16,'ipv4'],['172.16.0.0',12,'ipv4'],['192.168.0.0',16,'ipv4'],['224.0.0.0',3,'ipv4'],['::',128,'ipv6'],['::1',128,'ipv6'],['fc00::',7,'ipv6'],['fe80::',10,'ipv6'],['ff00::',8,'ipv6']])privateIps.addSubnet(ip,bits,type);
function publicIp(ip){return ip&&!privateIps.check(ip,isIP(ip)===4?'ipv4':'ipv6')?ip:null;}

// PHP-compatible candidates are reporting assertions only, never security identities.
function reportedIp(req) {
 for(const [header,source] of [['cf-connecting-ip','unverified_cf_header'],['x-forwarded-for','unverified_forwarded'],['x-real-ip','unverified_real_header']]){
  const raw=req.headers?.[header];
  if(typeof raw!=='string'||raw.length>2048||/[\x00-\x1f\x7f]/.test(raw))continue;
  const candidates=raw.split(',');if(candidates.length>16)continue;
  for(const value of candidates){const ip=publicIp(normalizeIp(value));if(ip)return {ip,visitor_ip_source:source,visitor_ip_trusted:false};}
 }
 const ip=publicIp(normalizeIp(req.socket?.remoteAddress));
 return {ip,visitor_ip_source:ip?'unverified_peer':'unknown',visitor_ip_trusted:false};
}

// Only deployment-owned proxy CIDRs may confer trust; never use a header or form field as configuration.
export function visitorIp(req,proxyCidrs='',directConnection=false) {
 let peer=normalizeIp(req.socket?.remoteAddress);
 if(!peer)return null;
 if(directConnection)return publicIp(peer); // Explicitly configured direct hosting only; ignore all forwarded headers.
 if(typeof proxyCidrs!=='string'||!proxyCidrs.trim())return null;
 const trusted=new BlockList();
 const entries=proxyCidrs?proxyCidrs.split(',').map(v=>v.trim()):[];
 if(entries.length>32||String(proxyCidrs).length>2048)return null;
 try{for(const cidr of entries){const [ip,bits,...rest]=cidr.split('/'),version=isIP(ip),prefix=Number(bits);if(rest.length||!version||!/^\d+$/.test(bits||'')||prefix<1||prefix>(version===4?32:128))return null;trusted.addSubnet(ip,prefix,version===4?'ipv4':'ipv6');}}catch{return null;}
 const isTrusted=ip=>trusted.check(ip,isIP(ip)===4?'ipv4':'ipv6');
 if(!isTrusted(peer))return null;
 const raw=req.headers?.['x-forwarded-for'];
 if(typeof raw!=='string'||raw.length>2048)return null;
 const chain=raw.split(',').map(normalizeIp);
 if(!chain.length||chain.length>16||chain.some(ip=>!ip))return null;
 for(let i=chain.length-1;i>=0&&isTrusted(peer);i--)peer=chain[i];
 return isTrusted(peer)?null:publicIp(peer);
}

export function visitorMetadata(req,proxyCidrs='',directConnection=false) {
 const raw=req.headers?.['user-agent'];
 const ua=typeof raw==='string'&&raw.length<=1024&&!/[\x00-\x1f\x7f]/.test(raw)?raw:'';
 const uaOs=/iPad|iPhone|iPod/i.test(ua)?'iOS':/Android/i.test(ua)?'Android':/CrOS/i.test(ua)?'ChromeOS':/Windows/i.test(ua)?'Windows':/Macintosh|Mac OS X/i.test(ua)?'macOS':/Linux/i.test(ua)?'Linux':null;
 const platforms={'"Windows"':'Windows','"macOS"':'macOS','"Linux"':'Linux','"Chrome OS"':'ChromeOS','"Chromium OS"':'ChromeOS','"Android"':'Android','"iOS"':'iOS'};
 const platform=req.headers?.['sec-ch-ua-platform'];
 const hint=typeof platform==='string'&&platform.length<=32&&Object.hasOwn(platforms,platform)?platforms[platform]:null;
 // A generic desktop platform must not override explicit mobile OS/device signals.
 const os=['iOS','Android'].includes(uaOs)&&hint&&!['iOS','Android'].includes(hint)?uaOs:hint||uaOs;
 const mobile=req.headers?.['sec-ch-ua-mobile'];
 const device=/iPad|Tablet|PlayBook|Silk/i.test(ua)?'tablet':mobile==='?1'?'mobile':/Mobile|iPhone|iPod|IEMobile|Opera Mini|webOS/i.test(ua)?'mobile':os==='Android'?'tablet':os==='iOS'?null:os?'desktop':null;
 return {ip:visitorIp(req,proxyCidrs,directConnection)||reportedIp(req).ip,device,os};
}
export function normalizeVisitor(value={}) {
 if(!value||typeof value!=='object')value={};
 return {ip:publicIp(normalizeIp(value.ip)),device:['mobile','tablet','desktop'].includes(value.device)?value.device:null,os:['iOS','Android','ChromeOS','Windows','macOS','Linux'].includes(value.os)?value.os:null};
}
export function visitorHeaders(req,proxyCidrs='',directConnection=false) {
 const metadata=visitorMetadata(req,proxyCidrs,directConnection),trusted=visitorIp(req,proxyCidrs,directConnection);
 const source=trusted?(directConnection?'direct':'trusted_proxy'):reportedIp(req).visitor_ip_source;
 return {...Object.fromEntries(Object.entries(metadata).filter(([,v])=>v!==null).map(([k,v])=>['X-MBA-Visitor-'+k,v])),
  'X-MBA-Visitor-IP-Trusted':trusted?'1':'0','X-MBA-Visitor-IP-Source':source};
}
export function visitorFromHeaders(headers) {
 return normalizeVisitorContext({...normalizeVisitor({ip:headers['x-mba-visitor-ip'],device:headers['x-mba-visitor-device'],os:headers['x-mba-visitor-os']}),
  visitor_ip_trusted:headers['x-mba-visitor-ip-trusted']==='1',visitor_ip_source:headers['x-mba-visitor-ip-source']});
}
export function normalizeVisitorContext(value={}) {
 const metadata=normalizeVisitor(value);
 const source=['direct','trusted_proxy','unverified_cf_header','unverified_forwarded','unverified_real_header','unverified_peer'].includes(value?.visitor_ip_source)?value.visitor_ip_source:'unknown';
 const trusted=Boolean(metadata.ip&&value?.visitor_ip_trusted===true&&['direct','trusted_proxy'].includes(source));
 return {...metadata,visitor_ip_source:metadata.ip?source:'unknown',visitor_ip_trusted:trusted};
}
