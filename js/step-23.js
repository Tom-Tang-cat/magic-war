
// 联机渠道只在此处选择。18787 留给本机协议14回归测试；8787 是旧版独立服。
(() => {
  const gz='https://yuzhouwudichaojipilizhoushuhuizhan.site';
  const toy=document.body.getAttribute('data-publication')==='bilibili-toy'||/(^|\.)bilibili\.com$/.test(location.hostname);
  const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  const test=local&&location.port==='18787';
  const web=location.protocol==='file:'||local&&location.port!=='8787'||['43.138.139.198',new URL(gz).hostname].includes(location.hostname);
  const pool=toy?'toy14':test?'test14':web?'gz14':'legacy';
  const server=toy?gz+'/toy14':pool==='gz14'?(local||location.protocol==='file:'?gz:location.origin)+'/rb':'';
  window.XXJZ_NET_SERVER=server;
  window.XXJZ_NET_PROFILE=Object.freeze({pool,server,toy,protocol:pool==='legacy'?11:14});
})();

