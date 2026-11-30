/* ==========================================================================
   Manage Registrations (admin only)
   Lists every registration with the user, the event and the status.
   Pending ones can be accepted or rejected with a message.
 
   Rules implemented here:
   - only a Pending registration can be decided (checked inside decide())
   - Reject needs a message; Accept is optional and gets a default message
   - seats are re-counted from storage at the moment Accept is clicked
   ========================================================================== */
(function () {
  'use strict';
 
  var DEFAULT_ACCEPT_MESSAGE = 'Your registration was accepted';
 
  var container = document.getElementById('requests');
  var emptyState = document.getElementById('empty-state');
  var countBox = document.getElementById('result-count');
 
  function makeEl(tag, className, text) {
    var node = document.createElement(tag);
    if (className) {
      node.className = className;
    }
    if (text !== undefined) {
      node.textContent = text;
    }
    return node;
  }
 
  function makeBadge(status) {
    return makeEl('span', 'badge badge-' + String(status).toLowerCase(), status);
  }
 
  /* Seats are taken by Accepted registrations only. */
  function acceptedCount(eventId) {
    return find(TABLES.REGISTRATIONS, function (registration) {
      return Number(registration.eventId) === Number(eventId) && registration.status === 'Accepted';
    }).length;
  }
 
  /* The only place a decision is saved. Returns { ok, text }. */
  function decide(registrationId, decision, rawMessage) {
    if (!isAdmin()) {
      return { ok: false, text: 'Only an administrator can decide on registrations.' };
    }
 
    var registration = getById(TABLES.REGISTRATIONS, registrationId);
    if (!registration) {
      return { ok: false, text: 'This registration no longer exists.' };
    }
    if (registration.status !== 'Pending') {
      return { ok: false, text: 'This registration was already ' + registration.status.toLowerCase() + '.' };
    }
 
    var message = String(rawMessage || '').trim();
 
    if (decision === 'Rejected' && message === '') {
      return { ok: false, text: 'A message is required when rejecting.' };
    }
 
    if (decision === 'Accepted') {
      var event = getById(TABLES.EVENTS, registration.eventId);
      if (!event) {
        return { ok: false, text: 'This event no longer exists, so it cannot be accepted.' };
      }
      var taken = acceptedCount(event.id);
      var total = Number(event.numberOfSeats);
      if (taken >= total) {
        return {
          ok: false,
          text: 'Cannot accept: "' + event.title + '" is full (' + taken + ' of ' + total + ' seats taken). You can reject this request instead.'
        };
      }
      if (message === '') {
        message = DEFAULT_ACCEPT_MESSAGE;
      }
    }
 
    var saved = update(TABLES.REGISTRATIONS, registration.id, { status: decision, message: message });
    if (!saved) {
      return { ok: false, text: 'Something went wrong while saving. Please try again.' };
    }
    return { ok: true, text: 'Registration ' + decision.toLowerCase() + '.' };
  }
 
  function buildDecisionForm(registration) {
    var form = makeEl('form');
    form.setAttribute('novalidate', '');
    form.setAttribute('data-id', registration.id);
 
    var group = makeEl('div', 'form-group');
    var label = makeEl('label', undefined, 'Message to user (required when rejecting)');
    label.setAttribute('for', 'msg-' + registration.id);
    var textarea = makeEl('textarea');
    textarea.id = 'msg-' + registration.id;
    textarea.name = 'message';
    textarea.rows = 2;
    textarea.maxLength = 200;
    textarea.placeholder = 'Optional when accepting. Explain the reason when rejecting.';
    group.appendChild(label);
    group.appendChild(textarea);
    form.appendChild(group);
 
    var actions = makeEl('div', 'form-actions');
    var accept = makeEl('button', 'btn btn-success', 'Accept');
    accept.type = 'button';
    accept.setAttribute('data-decision', 'Accepted');
    var reject = makeEl('button', 'btn btn-danger', 'Reject');
    reject.type = 'button';
    reject.setAttribute('data-decision', 'Rejected');
    actions.appendChild(accept);
    actions.appendChild(reject);
    form.appendChild(actions);
 
    /* inline error messages under the field (from form-ui.js) */
    showInlineErrors(form);
    /* typing clears the custom "message required" error */
    textarea.addEventListener('input', function () {
      textarea.setCustomValidity('');
    });
    return form;
  }
 
  function buildCard(registration) {
    var user = getById(TABLES.USERS, registration.userId);
    var event = getById(TABLES.EVENTS, registration.eventId);
    var username = user ? user.username : 'Deleted user';
    var eventTitle = event ? event.title : 'Deleted event';
 
    var card = makeEl('article', 'request-card');
    var info = makeEl('div', 'request-info');
    info.appendChild(makeEl('h3', undefined, username + ' wants to join: ' + eventTitle));
 
    var meta = makeEl('p', 'meta');
    var seats = event ? ' | Seats: ' + acceptedCount(event.id) + ' of ' + event.numberOfSeats + ' taken' : '';
    meta.appendChild(document.createTextNode('Received: ' + (registration.registerDate || '-') + seats + ' | Status: '));
    meta.appendChild(makeBadge(registration.status));
    info.appendChild(meta);
 
    if (registration.status !== 'Pending') {
      var sent = makeEl('p');
      sent.appendChild(makeEl('strong', undefined, 'Message sent: '));
      sent.appendChild(document.createTextNode(registration.message || '-'));
      info.appendChild(sent);
    }
    card.appendChild(info);
 
    if (registration.status === 'Pending') {
      card.appendChild(buildDecisionForm(registration));
    }
    return card;
  }
 
  function render() {
    var all = getAll(TABLES.REGISTRATIONS).slice();
 
    /* Pending first, then decided ones; newest first inside each group. */
    all.sort(function (a, b) {
      var aPending = a.status === 'Pending' ? 0 : 1;
      var bPending = b.status === 'Pending' ? 0 : 1;
      if (aPending !== bPending) {
        return aPending - bPending;
      }
      return Number(b.id) - Number(a.id);
    });
 
    container.textContent = '';
 
    if (all.length === 0) {
      emptyState.hidden = false;
      countBox.textContent = '';
      return;
    }
 
    emptyState.hidden = true;
    var pending = all.filter(function (registration) { return registration.status === 'Pending'; }).length;
    countBox.textContent = all.length + ' registration(s): ' + pending + ' pending, ' + (all.length - pending) + ' decided.';
 
    all.forEach(function (registration) {
      container.appendChild(buildCard(registration));
    });
  }
 
  /* One click listener for all Accept / Reject buttons (no inline handlers). */
  container.addEventListener('click', function (event) {
    var button = event.target.closest('button[data-decision]');
    if (!button) {
      return;
    }
    var form = button.closest('form');
    var textarea = form.querySelector('textarea');
    var decision = button.getAttribute('data-decision');
 
    /* Reject makes the message required, Accept makes it optional. */
    textarea.required = decision === 'Rejected';
    textarea.setCustomValidity('');
    if (decision === 'Rejected' && textarea.value.trim() === '') {
      textarea.setCustomValidity('A message is required when rejecting.');
    }
    if (!form.checkValidity()) {
      hideFormMessage();
      return;                      /* the inline error is shown by form-ui.js */
    }
    refreshFieldMessage(textarea); /* clear any old error */
 
    var result = decide(form.getAttribute('data-id'), decision, textarea.value);
    render();                      /* redraw from storage so the page is never stale */
    showFormMessage(result.ok ? 'success' : 'error', result.text);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
 
  render();
})();
 
