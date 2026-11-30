/* ==========================================================================
   Member 3 — Register page (User only). Creates ONE Pending registration.
   Every rule (full / past / already registered) is checked again on submit.
   ========================================================================== */

var registerForm = document.getElementById('register-form');
var registerInfo = document.getElementById('register-info');
var registerSubmit = document.getElementById('register-submit');
var cancelLink = document.getElementById('cancel-link');

var regEventId = new URLSearchParams(window.location.search).get('id');

showInlineErrors(registerForm);

if (regEventId !== null) {
  cancelLink.href = 'eventdetails.html?id=' + encodeURIComponent(regEventId);
}

function fillEventInfo(ev) {
  registerInfo.textContent = '';
  var title = document.createElement('strong');
  title.textContent = 'Selected: ' + ev.title;
  registerInfo.appendChild(title);
  registerInfo.appendChild(document.createElement('br'));
  registerInfo.appendChild(document.createTextNode(
    ev.date + ' \u2022 ' + ev.location + ' \u2022 ' + ev.category + ' \u2022 ' +
    EventRules.remainingSeats(ev) + ' of ' + ev.numberOfSeats + ' seats left'
  ));
}

function lockForm(message) {
  showFormMessage('error', message);
  registerSubmit.disabled = true;
  Array.prototype.forEach.call(registerForm.elements, function (field) { field.disabled = true; });
}

var initial = EventRules.getRegisterState(regEventId);
if (!initial.event) {
  registerInfo.hidden = true;
  lockForm(initial.reason);
} else {
  fillEventInfo(initial.event);
  if (!initial.canRegister) {
    lockForm(initial.reason);
  }
}

registerForm.addEventListener('submit', function (event) {
  event.preventDefault();
  hideFormMessage();

  var result = EventRules.registerForEvent(regEventId, {
    fullName: document.getElementById('fullname').value.trim(),
    phone: document.getElementById('phone').value.trim(),
    reason: document.getElementById('reason').value.trim()
  });

  if (!result.ok) {
    lockForm(result.message);
    return;
  }
  showFormMessage('success', result.message);
  registerSubmit.disabled = true;
  setTimeout(function () { window.location.href = 'myevents.html'; }, 1200);
});
