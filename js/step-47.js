
(function () {
  'use strict';
  function TRUE() { return true; }
  function FALSE() { return false; }
  function assign(name, fn) { try { window[name] = fn; } catch (e) {} }

  function patchToyUnlock() {
    var tu = window.ToyUnlock;
    if (!tu) return;
    if (tu.__offlineAllUnlocked) return;
    try {
      var origList = tu.activityList;
      if (typeof origList === 'function') {
        tu.activityList = function () {
          var rows = origList.apply(this, arguments);
          if (rows && rows.length) for (var i = 0; i < rows.length; i++) rows[i].available = true;
          return rows;
        };
      }
      tu.hasFullAccess = TRUE;
      tu.isAuthorPreview = TRUE;
      tu.hasMonthlyCharge = TRUE;
      tu.youthAvailable = TRUE;
      tu.titleChargeState = TRUE;
      tu.isUnlocked = TRUE;
      tu.isLocked = function () { return false; };
      tu.__offlineAllUnlocked = true;
    } catch (e) {}
  }

  function patchGameFunctions() {
    ['toyAuthorPreview', 'toyFullAccess', 'catSkinAccess', 'youthVideoReady',
     'characterSkinVisible', 'characterSkinUnlocked', 'isEmoteOwned'].forEach(function (n) { assign(n, TRUE); });
    ['charLockedKey', 'bwMyCharLocked'].forEach(function (n) { assign(n, FALSE); });
  }

  function patchOtherSystems() {
    try { if (window.CheckinRewards && typeof window.CheckinRewards.ownsSkin === 'function') window.CheckinRewards.ownsSkin = TRUE; } catch (e) {}
    try { if (window.ActivityProgress && typeof window.ActivityProgress.owns === 'function') window.ActivityProgress.owns = TRUE; } catch (e) {}
    try { if (window.HuaiyuStory && typeof window.HuaiyuStory.hasUnbrokenEnding === 'function') window.HuaiyuStory.hasUnbrokenEnding = TRUE; } catch (e) {}
  }

  function refreshUnlockedUI() {
    try { if (typeof window.loadEmoteLoadout === 'function') window.loadEmoteLoadout(); } catch (e) {}
    try { if (typeof window.rebuildEmoteMenu === 'function') window.rebuildEmoteMenu(); } catch (e) {}
    try { if (typeof window.renderEmoteConfig === 'function') window.renderEmoteConfig(); } catch (e) {}
    try { if (typeof window.applyCharLock === 'function') window.applyCharLock(); } catch (e) {}
    try { if (typeof window.syncCharLock === 'function') window.syncCharLock(); } catch (e) {}
  }

  function applyAll() {
    patchToyUnlock();
    patchGameFunctions();
    patchOtherSystems();
    refreshUnlockedUI();
  }
  window.__offlineApplyAllUnlocked = applyAll;
  window.__offlineAllUnlocked = true;
  applyAll();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', applyAll, { once: true });
  try { window.openFriendRoom = function () { if (typeof window.sysToast === 'function') window.sysToast('离线版已移除联机功能', 2200); }; } catch (e) {}
})();
