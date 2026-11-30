/* ==========================================================================
   My Registrations (user only)
   Lists the logged-in user's registrations. Event details are looked up by
   eventId from the events table (nothing is copied into the registration).
   ========================================================================== */
(function () {
  'use strict';

  var tbody = document.getElementById('registrations-body');
  var tableWrap = document.getElementById('table-wrap');
  var emptyState = document.getElementById('empty-state');
  var countBox = document.getElementById('result-count');

  function makeCell(text) {
    var td = document.createElement('td');
    td.textContent = text;
    return td;
  }

  function makeBadge(status) {
    var span = document.createElement('span');
    span.className = 'badge badge-' + String(status).toLowerCase();
    span.textContent = status;
    return span;
  }

  /* What the user reads in the message column. */
  function messageFor(registration) {
    var text = String(registration.message || '').trim();
    if (text) {
      return text;
    }
    if (registration.status === 'Pending') {
      return 'Waiting for the organizer to decide.';
    }
    if (registration.status === 'Accepted') {
      return 'Your registration was accepted';
    }
    return 'No message was provided.';
  }

  function render() {
    var session = getSession();
    if (!session) {
      return;
    }

    /* Only this user's own registrations, newest first. */
    var mine = find(TABLES.REGISTRATIONS, function (registration) {
      return Number(registration.userId) === Number(session.id);
    });
    mine.sort(function (a, b) {
      return Number(b.id) - Number(a.id);
    });

    tbody.textContent = '';

    if (mine.length === 0) {
      tableWrap.hidden = true;
      emptyState.hidden = false;
      countBox.textContent = '';
      return;
    }

    tableWrap.hidden = false;
    emptyState.hidden = true;
    countBox.textContent = mine.length === 1 ? 'You have 1 registration.' : 'You have ' + mine.length + ' registrations.';

    mine.forEach(function (registration) {
      var event = getById(TABLES.EVENTS, registration.eventId);
      var row = document.createElement('tr');

      if (event) {
        var titleCell = document.createElement('td');
        var link = document.createElement('a');
        link.href = 'eventdetails.html?id=' + encodeURIComponent(event.id);
        link.textContent = event.title;
        titleCell.appendChild(link);
        row.appendChild(titleCell);
        row.appendChild(makeCell(event.date));
        row.appendChild(makeCell(event.location));
      } else {
        /* The admin deleted the event after the user registered. */
        row.appendChild(makeCell('Event no longer available'));
        row.appendChild(makeCell('-'));
        row.appendChild(makeCell('-'));
      }

      row.appendChild(makeCell(registration.registerDate || '-'));

      var statusCell = document.createElement('td');
      statusCell.appendChild(makeBadge(registration.status));
      row.appendChild(statusCell);

      row.appendChild(makeCell(messageFor(registration)));
      tbody.appendChild(row);
    });
  }

  render();
})();
