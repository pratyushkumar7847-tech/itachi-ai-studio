(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const toast = (m) => { try { if (typeof showToast === 'function') showToast(m); } catch (e) {} };

  // Centralized Key Masking & Wipe Helper (reduces accidental key exposure in logs/UI)
  window.ItachiKeyVault = {
    mask: function (keyStr) {
      const s = String(keyStr || '').trim();
      if (s.length <= 8) return s ? '••••••••' : '';
      return s.slice(0, 4) + '••••' + s.slice(-4);
    },
    isDirectMode: function () {
      try {
        return !(localStorage.getItem('nexa_cf_worker_url_v1') || '').trim();
      } catch (e) {
        return true;
      }
    },
    clearAllStoredKeys: function () {
      try {
        const toRemove = [];
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && /key|token|secret|vault|worker/i.test(k)) toRemove.push(k);
        }
        toRemove.forEach(k => localStorage.removeItem(k));
        if (typeof setCustomWorkerUrl === 'function') setCustomWorkerUrl('', '');
      } catch (e) {}
      toast('All saved API keys & worker tokens cleared');
      return true;
    },
    audit: function () {
      return {
        version: 'V82',
        directMode: this.isDirectMode(),
        usesDeviceSensors: false,
        pwaManifestLinked: !!document.querySelector('link[rel="manifest"]')
      };
    }
  };

  // Warn user explicitly if they enter a custom third-party Worker/Proxy URL
  function wireProxySafetyWarning() {
    const wf = $('sideCfWorkerInput');
    if (wf && !wf.dataset.v81Warned) {
      wf.dataset.v81Warned = '1';
      wf.addEventListener('change', () => {
        const val = (wf.value || '').trim();
        const resEl = $('sideCfWorkerTestResult');
        if (val && resEl) {
          resEl.style.color = '#d97706';
          resEl.textContent = '⚠️ Custom Worker set: sirf apna khud ka Cloudflare Worker URL hi use karein.';
        }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wireProxySafetyWarning);
  } else {
    wireProxySafetyWarning();
  }
})();


// Register PWA Service Worker when served over HTTPS or localhost (GitHub Pages ready)
(function registerItachiPwa() {
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    });
  }
})();
