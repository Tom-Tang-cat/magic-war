
// 仅 Toy 查询关系。不能用永久解锁记录、昵称、月充或本地存档替代当前关系。
const toyFanCheck = (() => {
  let pending = null;
  async function query() {
    const sdk = window.toy;
    if (!sdk || typeof sdk.getAuthorRelation !== 'function') return '请在哔哩哔哩 App 登录并关注 UP 主后联机';
    let timer;
    try {
      const result = await Promise.race([sdk.getAuthorRelation(),new Promise(resolve => {
        timer = setTimeout(() => resolve(null), 6000);
      })]);
      if (result && result.status === 'unauthorized') return '请先登录 B 站并关注 UP 主后联机';
      if (result && result.status === 'ok' && result.data) {
        const d = result.data;
        if (d.isAuthor === true || d.isFollowing === true) return '';
        if (d.isFollowing === false) return '仅限粉丝联机，请先关注 UP 主后重试';
      }
    } catch (e) {} finally { clearTimeout(timer); }
    return '暂时无法验证关注状态，请稍后重试';
  }
  return async function() {
    if (!pending) pending = query().then(msg => { pending = null; return msg; });
    const msg = await pending;
    if (!msg) return true;
    if (NETG.room) showFriendDraftNotice(msg);
    else if (!roomScreen.hidden) renderFriendRoom(msg);
    else titleToast(msg);
    return false;
  };
})();
async function toyMonthlyNow(){
  try {
    const r=await window.ToyUnlock.checkRoomCharge();
    return !!(r && r.known && r.ok && r.status==='ok');
  } catch(e){return false;}
}
let toyFanOpening = false;
async function openFriendRoom() {
  if (!NET_PROFILE.toy) return openVerifiedLobby();
  if (toyFanOpening || ROOM.channel) return;
  toyFanOpening = true;
  const btn = document.getElementById('friendRoomButton');
  const label = btn.querySelector('.lbl');
  const title = document.getElementById('titleScreen');
  label.textContent = '验证关注…';btn.disabled = true;
  try {
    if (await toyFanCheck() && !ROOM.channel && title.style.display !== 'none') openVerifiedLobby();
  } finally { label.textContent = '对战大厅';btn.disabled = false;toyFanOpening = false; }
}

