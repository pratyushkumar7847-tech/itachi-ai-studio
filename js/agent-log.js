(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const toast = (m) => { try { if (typeof showToast === 'function') showToast(m); } catch (e) {} };

  const MAX_STEPS = 40;
  let _steps = [];
  let _activeTimer = null;
  let _stepSeq = 0;

  function ensureAgentTaskLogStrip() {
    if ($('itachiV78StepStrip')) return $('itachiV78StepStrip');
    const dock = document.querySelector('.composer-dock') || document.querySelector('#chatInput')?.parentElement || document.body;
    const strip = document.createElement('div');
    strip.id = 'itachiV78StepStrip';
    strip.style.cssText = [
      'display:none;',
      'margin:0 12px 6px;',
      'border-radius:14px;',
      'background:#ffffff;',
      'border:1px solid #e4e4e7;',
      'box-shadow:0 6px 20px rgba(9,9,11,0.06);',
      'overflow:hidden;',
      'font-family:system-ui,-apple-system,sans-serif;'
    ].join('');

    strip.innerHTML = `
      <div id="v78StepHeader" style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px;background:#fafafa;border-bottom:1px solid #f4f4f5;cursor:pointer;">
        <div style="display:flex;align-items:center;gap:8px;min-width:0;">
          <span id="v78StepDot" style="width:8px;height:8px;border-radius:999px;background:#10b981;flex-shrink:0;"></span>
          <span id="v78StepCurrentLabel" style="font-size:12px;font-weight:700;color:#09090b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Ready</span>
        </div>
        <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
          <span id="v78StepCountBadge" style="font-size:11px;font-weight:700;color:#52525b;background:#f4f4f5;padding:2px 7px;border-radius:999px;">0 steps</span>
          <button type="button" id="v78StepToggleListBtn" style="border:none;background:transparent;color:#3f3f46;font-size:11px;font-weight:700;cursor:pointer;padding:2px 4px;">Log ▾</button>
          <button type="button" id="v78StepClearBtn" style="border:none;background:transparent;color:#71717a;font-size:11px;font-weight:700;cursor:pointer;padding:2px 4px;">✕</button>
        </div>
      </div>
      <div id="v78StepList" style="display:block;max-height:118px;overflow-y:auto;padding:6px 12px 8px;font-size:11.5px;line-height:1.45;color:#27272a;"></div>
    `;

    if (dock && dock.parentNode) {
      dock.parentNode.insertBefore(strip, dock);
    } else {
      document.body.appendChild(strip);
    }

    $('v78StepToggleListBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const listEl = $('v78StepList');
      if (!listEl) return;
      const open = listEl.style.display !== 'none';
      listEl.style.display = open ? 'none' : 'block';
      $('v78StepToggleListBtn').textContent = open ? 'Log ▸' : 'Log ▾';
    });

    $('v78StepHeader')?.addEventListener('click', () => {
      $('v78StepToggleListBtn')?.click();
    });

    $('v78StepClearBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      _steps = [];
      renderAgentTaskLogStrip();
      const s = $('itachiV78StepStrip');
      if (s) s.style.display = 'none';
    });

    return strip;
  }

  function renderAgentTaskLogStrip() {
    const strip = ensureAgentTaskLogStrip();
    const labelEl = $('v78StepCurrentLabel');
    const badgeEl = $('v78StepCountBadge');
    const listEl = $('v78StepList');
    const dotEl = $('v78StepDot');
    if (!strip || !labelEl || !badgeEl || !listEl) return;

    if (!_steps.length) {
      strip.style.display = 'none';
      return;
    }
    strip.style.display = 'block';

    const latest = _steps[_steps.length - 1];
    const runningCount = _steps.filter(s => s.status === 'running').length;
    labelEl.textContent = latest.text;
    badgeEl.textContent = runningCount ? `Working · ${latest.elapsedSec}s` : `${_steps.length} steps done`;
    if (dotEl) {
      dotEl.style.background = runningCount ? '#2563eb' : (latest.status === 'error' ? '#ef4444' : '#10b981');
    }

    listEl.innerHTML = _steps.slice(-8).map((st) => {
      const icon = st.status === 'running' ? '⏳' : (st.status === 'error' ? '⚠️' : '✅');
      const color = st.status === 'running' ? '#1d4ed8' : (st.status === 'error' ? '#b91c1c' : '#27272a');
      return `<div style="display:flex;align-items:flex-start;gap:6px;padding:2px 0;color:${color};">` +
        `<span style="flex-shrink:0;">${icon}</span>` +
        `<span style="flex:1;word-break:break-word;">${String(st.text).replace(/</g, '&lt;')}</span>` +
        `<span style="color:#71717a;font-size:10.5px;flex-shrink:0;">${st.elapsedSec}s</span>` +
      `</div>`;
    }).join('');
    listEl.scrollTop = listEl.scrollHeight;
  }

  window.itachiLiveStep = function (text, status = 'running') {
    const cleanText = String(text || '').trim();
    if (!cleanText) return null;
    const strip = ensureAgentTaskLogStrip();
    strip.style.display = 'block';
    const id = ++_stepSeq;
    const entry = {
      id,
      text: cleanText,
      status,
      startedAt: Date.now(),
      elapsedSec: 0
    };
    _steps.push(entry);
    if (_steps.length > MAX_STEPS) _steps.shift();
    renderAgentTaskLogStrip();

    if (!_activeTimer) {
      _activeTimer = setInterval(() => {
        let anyRunning = false;
        const now = Date.now();
        for (const item of _steps) {
          item.elapsedSec = Math.max(0, Math.round((now - item.startedAt) / 1000));
          if (item.status === 'running') anyRunning = true;
        }
        renderAgentTaskLogStrip();
        if (!anyRunning && _steps.every(s => (now - s.startedAt) > 12000)) {
          clearInterval(_activeTimer);
          _activeTimer = null;
        }
      }, 1000);
    }
    return id;
  };

  window.itachiCompleteStep = function (id, finalText, status = 'done') {
    const item = _steps.find(s => s.id === id);
    if (item) {
      if (finalText) item.text = String(finalText).trim();
      item.status = status;
      item.elapsedSec = Math.max(1, Math.round((Date.now() - item.startedAt) / 1000));
    }
    renderAgentTaskLogStrip();
  };

  // Hook into ClipDiff & Single-Order Goal Runner so every sub-step appears live as it happens
  const _origClipDiff = window.itachiApplyClipDiffToEditor;
  if (typeof _origClipDiff === 'function') {
    window.itachiApplyClipDiffToEditor = async function (inputText) {
      const s1 = window.itachiLiveStep(`ClipDiff: "${String(inputText || 'clip').slice(0, 32)}" ke liye cues & search chal raha hai...`, 'running');
      try {
        const res = await _origClipDiff(inputText);
        window.itachiCompleteStep(s1, `ClipDiff cues & FX live preview mein set ho gaye`, 'done');
        return res;
      } catch (e) {
        window.itachiCompleteStep(s1, `ClipDiff step mein dikkat aayi: ${e && e.message || e}`, 'error');
        throw e;
      }
    };
  }

  const _origGoalRunner = window.itachiRunSingleOrderGoal;
  if (typeof _origGoalRunner === 'function') {
    window.itachiRunSingleOrderGoal = async function (goalText) {
      const s1 = window.itachiLiveStep(`Goal shuru: "${String(goalText || '').slice(0, 36)}" — search & GitHub check...`, 'running');
      try {
        const res = await _origGoalRunner(goalText);
        window.itachiCompleteStep(s1, `Goal complete: findings & plan chat mein post ho gaye`, 'done');
        return res;
      } catch (e) {
        window.itachiCompleteStep(s1, `Goal execution error: ${e && e.message || e}`, 'error');
        throw e;
      }
    };
  }

  // Expose a quick test helper so user can see live step-by-step updates anytime
  window.itachiDemoLiveSteps = function (taskTitle) {
    const title = String(taskTitle || 'Browser research & code upgrade').trim();
    const a = window.itachiLiveStep(`1/3 Search: "${title}" ke liye sources & GitHub check...`, 'running');
    setTimeout(() => {
      window.itachiCompleteStep(a, `1/3 Sources & patterns mil gaye`, 'done');
      const b = window.itachiLiveStep(`2/3 Build: Architecture & clean logic prepare ho raha hai...`, 'running');
      setTimeout(() => {
        window.itachiCompleteStep(b, `2/3 Logic & UI plan ready`, 'done');
        const c = window.itachiLiveStep(`3/3 Verify: Final output & safety check chal raha hai...`, 'running');
        setTimeout(() => {
          window.itachiCompleteStep(c, `3/3 Complete — output ready`, 'done');
          toast('Live steps complete');
        }, 900);
      }, 900);
    }, 800);
  };
})();
/* ===== V83: OTP / CAPTCHA Human-in-the-Loop Pause-Resume ===== */
(function () {
  'use strict';

  function showOtpPauseModal(reasonText, imgSrc) {
    return new Promise((resolve) => {
      let box = document.getElementById('itachiOtpPauseModal');
      if (!box) {
        box = document.createElement('div');
        box.id = 'itachiOtpPauseModal';
        box.style.cssText = 'position:fixed;inset:0;z-index:99998;background:rgba(9,9,11,0.65);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:14px;font-family:system-ui,-apple-system,sans-serif;';
        box.innerHTML = `
          <div style="width:100%;max-width:420px;background:#ffffff;color:#09090b;border-radius:18px;border:1px solid #e4e4e7;padding:16px;box-shadow:0 20px 50px rgba(0,0,0,0.3);">
            <div style="font-size:14.5px;font-weight:800;color:#b45309;">⏸ Agent Paused — OTP / CAPTCHA</div>
            <div id="itachiOtpReason" style="font-size:12.5px;color:#52525b;margin:6px 0 10px;line-height:1.45;"></div>
            <img id="itachiOtpImg" style="display:none;width:100%;max-height:170px;object-fit:contain;border-radius:10px;border:1px solid #e4e4e7;margin-bottom:10px;" />
            <input id="itachiOtpInput" type="text" placeholder="यहाँ OTP या कोड डालें..." style="width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid #d4d4d8;border-radius:10px;font-size:14px;margin-bottom:10px;" />
            <div style="display:flex;gap:8px;">
              <button type="button" id="itachiOtpResumeBtn" style="flex:1;border:none;background:#16a34a;color:#fff;padding:10px;border-radius:10px;font-weight:700;cursor:pointer;">▶ Resume Agent</button>
              <button type="button" id="itachiOtpCancelBtn" style="border:1px solid #d4d4d8;background:#f4f4f5;color:#18181b;padding:10px 12px;border-radius:10px;font-weight:700;cursor:pointer;">✕ Cancel</button>
            </div>
          </div>`;
        document.body.appendChild(box);
      }
      document.getElementById('itachiOtpReason').textContent = reasonText || 'वेबसाइट पर OTP या CAPTCHA आया है। कोड डालकर Resume दबाएँ।';
      const inp = document.getElementById('itachiOtpInput');
      const img = document.getElementById('itachiOtpImg');
      inp.value = '';
      if (imgSrc) { img.src = imgSrc; img.style.display = 'block'; } else { img.style.display = 'none'; }
      box.style.display = 'flex';
      inp.focus();

      const cleanup = (val) => { box.style.display = 'none'; resolve(val); };
      document.getElementById('itachiOtpResumeBtn').onclick = () => cleanup(inp.value.trim());
      document.getElementById('itachiOtpCancelBtn').onclick = () => cleanup(null);
    });
  }

  window.itachiPauseForOtp = showOtpPauseModal;

  function hookBrowserAction() {
    if (typeof NEXA_TOOLS === 'undefined' || !NEXA_TOOLS.browser_action || NEXA_TOOLS.browser_action.__otpHooked) return;
    const orig = NEXA_TOOLS.browser_action;
    const wrapped = async function (args) {
      const res = await orig.call(this, args);
      const txt = String((res && res.data) || '').toLowerCase();
      const hit = ['enter otp', 'verification code', 'captcha', 'recaptcha', 'verify you are human', '2fa'].find((k) => txt.includes(k));
      if (res && res.ok && hit) {
        if (typeof window.itachiLiveStep === 'function') {
          window.itachiLiveStep(`⏸ "${hit}" मिला — आपके OTP का इंतज़ार...`, 'running');
        }
        const userOtp = await showOtpPauseModal(`पेज पर "${hit}" दिखा है। अपना OTP डालकर Resume दबाएँ।`, null);
        if (userOtp) {
          res.data += `\n\n[USER_PROVIDED_OTP]: ${userOtp} (Use browser_action "type" to enter this OTP and continue)`;
        }
      }
      return res;
    };
    wrapped.__otpHooked = true;
    NEXA_TOOLS.browser_action = wrapped;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hookBrowserAction);
  else hookBrowserAction();
})();
