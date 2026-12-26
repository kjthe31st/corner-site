// Waitlist form. No cookies, no analytics, no third-party scripts.
// The URL and key below are the PUBLIC anon (publishable) key. It can only add a row to the waitlist table.
(function () {
  var URL_BASE = 'https://tdmykqdoqebctxnwktiu.supabase.co';
  var ANON_KEY = 'sb_publishable_MmqsmH8D26OLJVyhonR9tQ_D5fzN_OR';
  var EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

  function setup(form) {
    var email = form.querySelector('input[type="email"]');
    var consent = form.querySelector('input[name="marketing_consent"]');
    var trap = form.querySelector('input[name="website"]');
    var button = form.querySelector('button[type="submit"]');
    var status = form.querySelector('.wl-status');
    var source = form.getAttribute('data-source') === 'fuel_check' ? 'fuel_check' : 'home';
    var label = button.textContent;

    function say(msg, kind) {
      status.textContent = msg;
      status.className = 'wl-status ' + (kind || '');
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var value = email.value.trim();
      if (!value || value.length > 254 || !EMAIL_RE.test(value)) {
        say('Please enter a valid email address.', 'bad');
        email.setAttribute('aria-invalid', 'true');
        email.focus();
        return;
      }
      email.removeAttribute('aria-invalid');

      function done() {
        form.reset();
        say("You're on the list. We'll email you when the pilot opens.", 'good');
        button.textContent = 'Joined';
      }
      // Bots fill the hidden field. Pretend it worked and send nothing.
      if (trap && trap.value) { done(); return; }

      button.disabled = true;
      button.textContent = 'Sending...';
      say('', '');
      fetch(URL_BASE + '/rest/v1/waitlist', {
        method: 'POST',
        headers: {
          'apikey': ANON_KEY,
          'Content-Type': 'application/json',
          'Prefer': 'return=minimal'
        },
        body: JSON.stringify({ email: value, source: source, marketing_consent: !!(consent && consent.checked) }),
        credentials: 'omit',
        referrerPolicy: 'no-referrer'
      }).then(function (res) {
        if (res.status === 201 || res.status === 409) { done(); return; }
        throw new Error('status ' + res.status);
      }).catch(function () {
        button.disabled = false;
        button.textContent = label;
        say("Sorry, that didn't work. Please check your connection and try again.", 'bad');
      });
    });
  }

  document.querySelectorAll('form[data-waitlist]').forEach(setup);
})();
