/* ==========================================================================
   Member 3 — Event details (User only). Reads ?id= from the URL, shows every
   field + remaining seats, and enables Register only when the rules allow.
   ========================================================================== */

var detailsBox = document.getElementById('details-box');
var detailsMissing = document.getElementById('details-missing');
var registerBtn = document.getElementById('register-btn');
var registerReason = document.getElementById('register-reason');

var eventId = new URLSearchParams(window.location.search).get('id');

function setText(id, value) {
  document.getElementById(id).textContent = value;
}

function showDetails() {
  var ev = eventId === null ? null : getById(TABLES.EVENTS, eventId);

  if (!ev) {
    detailsBox.hidden = true;
    detailsMissing.hidden = false;
    return;
  }
  detailsMissing.hidden = true;
  detailsBox.hidden = false;

  var cls = EventRules.categoryClass(ev.category);
  document.getElementById('details-img').className = 'details-img img-' + cls;
  document.getElementById('details-img').setAttribute('aria-label', ev.category + ' event banner');

  var badge = document.getElementById('details-badge');
  badge.className = 'badge badge-' + cls;
  badge.textContent = ev.category;

  setText('details-title', ev.title);
  setText('details-id', ev.id);
  setText('details-date', ev.date);
  setText('details-location', ev.location);
  setText('details-category', ev.category);
  setText('details-seats', ev.numberOfSeats);
  setText('details-remaining', EventRules.remainingSeats(ev));
  setText('details-description', ev.description);

  var state = EventRules.getRegisterState(ev.id);
  registerBtn.disabled = !state.canRegister;
  registerReason.textContent = state.reason;
  registerReason.hidden = state.canRegister;
}

/* Re-check at click time (data may have changed since the page was drawn). */
registerBtn.addEventListener('click', function () {
  var state = EventRules.getRegisterState(eventId);
  if (!state.canRegister) {
    showDetails();                         /* refresh the button + reason */
    return;
  }
  window.location.href = 'register.html?id=' + encodeURIComponent(eventId);
});

showDetails();
