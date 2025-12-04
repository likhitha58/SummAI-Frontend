/* script.js
   Updated to call window.summarize from dummyApi.js.
   Safe to include on pages that may not have all elements.
*/
(function(){
  // helper to safely get element by id
  const $ = id => document.getElementById(id);

  // NAV PROFILE DROPDOWNS
  function wireProfile(btnId, dropId, loginId, logoutId) {
    const btn = $(btnId);
    const drop = $(dropId);
    const login = $(loginId);
    const logout = $(logoutId);

    if (!btn || !drop) return;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      drop.classList.toggle('hidden');
    });

    if (login) login.addEventListener('click', () => alert('Show login modal (demo)'));
    if (logout) logout.addEventListener('click', () => alert('Logged out (demo)'));

    document.addEventListener('click', () => {
      if (!drop.classList.contains('hidden')) drop.classList.add('hidden');
    });
    drop.addEventListener('click', (ev) => ev.stopPropagation());
  }

  wireProfile('profileBtn','profileDropdown','loginBtn','logoutBtn');
  wireProfile('profileBtn2','profileDropdown2','loginBtn2','logoutBtn2');

  // Grab elements (may be null on index.html)
  const summBtn = $('summBtn');
  const clearBtn = $('clearBtn');
  const inputText = $('inputText');
  const outputText = $('outputText');
  const copyBtn = $('copyBtn');
  const downloadBtn = $('downloadBtn');
  const styleSelect = $('styleSelect');
  const summaryLength = $('summaryLength');
  const summaryType = $('summaryType');

  // Fallback UI update helpers
  function setOutput(text) {
    if (!outputText) return;
    outputText.innerText = text;
    if (summaryLength) summaryLength.innerText = String((text||'').length);
  }

  // If button exists, wire the summarization action
  if (summBtn) {
    summBtn.addEventListener('click', async () => {
      const src = inputText ? inputText.value.trim() : '';
      if (!src) {
        setOutput('Paste some text on the left first.');
        return;
      }

      const mode = styleSelect ? styleSelect.value : 'extractive';

      // call dummy API (window.summarize provided by dummyApi.js)
      try {
        // show loading state
        setOutput('Generating summary…');

        const res = typeof window.summarize === 'function'
          ? await window.summarize({ text: src, mode, options: { delay: 650 } })
          : { summary: '(summarizer not available)', type: mode };

        setOutput(res.summary || '(No summary generated.)');
        if (summaryType) summaryType.innerText = res.type || mode;
      } catch (err) {
        setOutput('Error generating summary.');
        console.error(err);
      }
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', ()=> {
      if (inputText) inputText.value = '';
      setOutput('Summary will appear here after you click Summarize.');
      if (summaryType) summaryType.innerText = '—';
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', async ()=> {
      const text = outputText ? outputText.innerText.trim() : '';
      if (!text) return alert('No summary to copy.');
      try {
        await navigator.clipboard.writeText(text);
        alert('Summary copied to clipboard.');
      } catch(e){ alert('Copy failed.'); }
    });
  }

  if (downloadBtn) {
    downloadBtn.addEventListener('click', ()=> {
      const text = outputText ? outputText.innerText.trim() : '';
      if (!text) return alert('No summary to download.');
      const blob = new Blob([text], {type: 'text/plain;charset=utf-8'});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'summary.txt';
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  // initialize placeholder output if present
  if (outputText && (!outputText.innerText || outputText.innerText.trim() === '')) {
    outputText.innerText = 'Summary will appear here after you click Summarize.';
    if (summaryLength) summaryLength.innerText = '0';
    if (summaryType) summaryType.innerText = '—';
  }

})();
