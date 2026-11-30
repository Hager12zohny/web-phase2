/* ==========================================================================
   Member 3 — shared event/registration rules (used by events, search,
   event details and register pages). Everything is inside the EventRules
   object so it can never clash with other members' global names.

   Public:
     EventRules.todayString()
     EventRules.isPast(event)
     EventRules.acceptedCount(eventId)       Accepted registrations only
     EventRules.remainingSeats(event)        numberOfSeats - Accepted
     EventRules.getRegisterState(eventId)    { canRegister, reason, event }
     EventRules.registerForEvent(eventId, extra) -> { ok, message }
     EventRules.categoryClass(category)      'conference' | 'workshop' | 'meetup'
   ========================================================================== */

var EventRules = (function () {

  function todayString() {
    var now = new Date();
    var month = String(now.getMonth() + 1).padStart(2, '0');
    var day = String(now.getDate()).padStart(2, '0');
    return now.getFullYear() + '-' + month + '-' + day;   /* same format as <input type="date"> */
  }

  /* An event that happens today is still open; only earlier dates are past. */
  function isPast(event) {
    return event.date < todayString();
  }

  /* Only Accepted registrations take a seat. Pending/Rejected do not. */
  function acceptedCount(eventId) {
    return find(TABLES.REGISTRATIONS, function (reg) {
      return Number(reg.eventId) === Number(eventId) && reg.status === 'Accepted';
    }).length;
  }

  function remainingSeats(event) {
    return Math.max(0, Number(event.numberOfSeats) - acceptedCount(event.id));
  }

  function findUserRegistration(userId, eventId) {
    var matches = find(TABLES.REGISTRATIONS, function (reg) {
      return Number(reg.userId) === Number(userId) && Number(reg.eventId) === Number(eventId);
    });
    return matches.length > 0 ? matches[0] : null;
  }

  /* Always reads fresh data from storage, so it is safe to call again
     at the moment the button is clicked or the form is submitted. */
  function getRegisterState(eventId) {
    var session = getSession();
    var event = getById(TABLES.EVENTS, eventId);

    if (!event) {
      return { canRegister: false, reason: 'This event does not exist or was deleted.', event: null };
    }
    if (!session || session.role !== ROLE_USER) {
      return { canRegister: false, reason: 'Only signed-in users can register for events.', event: event };
    }
    if (isPast(event)) {
      return { canRegister: false, reason: 'Registration is closed: this event date has already passed.', event: event };
    }
    var existing = findUserRegistration(session.id, event.id);
    if (existing) {
      return {
        canRegister: false,
        reason: 'You have already registered for this event (status: ' + existing.status + ').',
        event: event
      };
    }
    if (remainingSeats(event) <= 0) {
      return { canRegister: false, reason: 'Registration is closed: this event is full.', event: event };
    }
    return { canRegister: true, reason: '', event: event };
  }

  /* Creates ONE Pending registration. `extra` = optional extra fields
     (fullName, phone, reason) kept from the Phase 1 register form. */
  function registerForEvent(eventId, extra) {
    var state = getRegisterState(eventId);     /* re-check every rule now */
    if (!state.canRegister) {
      return { ok: false, message: state.reason };
    }
    var session = getSession();
    var record = {
      userId: session.id,
      eventId: state.event.id,
      registerDate: todayString(),
      status: 'Pending',
      message: ''
    };
    if (extra) {
      if (extra.fullName) { record.fullName = extra.fullName; }
      if (extra.phone) { record.phone = extra.phone; }
      if (extra.reason) { record.reason = extra.reason; }
    }
    var saved = insert(TABLES.REGISTRATIONS, record);
    if (!saved) {
      return { ok: false, message: 'Could not save your registration. Please try again.' };
    }
    return { ok: true, message: 'Registration submitted. It is now pending the administrator\u2019s decision.' };
  }

  function categoryClass(category) {
    var key = String(category).toLowerCase();
    return (key === 'conference' || key === 'workshop' || key === 'meetup') ? key : 'conference';
  }

  return {
    todayString: todayString,
    isPast: isPast,
    acceptedCount: acceptedCount,
    remainingSeats: remainingSeats,
    getRegisterState: getRegisterState,
    registerForEvent: registerForEvent,
    categoryClass: categoryClass
  };
})();
