// Sends a form to FormSubmit. FormSubmit can take 10 seconds or more to answer, so the visitor is not kept waiting for it:
// `first` settles when it answers (ok) or after `graceMs` ("slow"), whichever comes first, and rejects only if the send
// fails before that. `done` is the real result; the caller shows a late failure notice if it rejects after "slow".
export function sendForm(url, payload, graceMs = 4000) {
  const done = fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload) })
    .then(async r => {
      if (!r.ok) throw new Error(String(r.status));
      const j = await r.json().catch(() => ({}));                  // FormSubmit answers 200 with success "false" before the address is activated
      if (String(j.success) === 'false') throw new Error(j.message || 'not sent');
      return 'ok';
    });
  const first = Promise.race([done, new Promise(res => setTimeout(() => res('slow'), graceMs))]);
  done.catch(() => {});                                            // the caller handles it through `first` or `done`
  return { first, done };
}
/** Notice for a send that failed after the confirmation was already shown. */
export const lateFailure = (box, c) => {
  const p = document.createElement('p'); p.className = 'form__status is-err'; p.setAttribute('role', 'alert');
  p.innerHTML = `We could not confirm that your request reached us by email. Please also message us on <a href="${c.messenger}" target="_blank" rel="noopener"><u>Messenger</u></a> or call <a href="${c.phoneHref}"><u>${c.phone}</u></a> so we do not miss you.`;
  box.prepend(p);
};
