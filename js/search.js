/* ==========================================================================
   Member 3 — Search events (User only).
   The six filters COMBINE (AND): an empty filter is ignored, every filled
   filter must match. Updates live as the user types.
   ========================================================================== */

var searchForm = document.getElementById('search-form');
var resultsBody = document.getElementById('results-body');
var resultsWrap = document.getElementById('results-wrap');
var resultsCount = document.getElementById('results-count');
var resultsEmpty = document.getElementById('results-empty');

function readFilters() {
  return {
    id: document.getElementById('event_id').value.trim(),
    title: document.getElementById('title').value.trim().toLowerCase(),
    date: document.getElementById('date').value,
    location: document.getElementById('location').value.trim().toLowerCase(),
    category: document.getElementById('category').value.toLowerCase(),
    seats: document.getElementById('seats').value.trim()
  };
}

function eventMatches(ev, f) {
  if (f.id !== '' && Number(ev.id) !== Number(f.id)) { return false; }
  if (f.title !== '' && ev.title.toLowerCase().indexOf(f.title) === -1) { return false; }
  if (f.date !== '' && ev.date !== f.date) { return false; }
  if (f.location !== '' && ev.location.toLowerCase().indexOf(f.location) === -1) { return false; }
  if (f.category !== '' && ev.category.toLowerCase() !== f.category) { return false; }
  /* "at least that many seats in total" */
  if (f.seats !== '' && Number(ev.numberOfSeats) < Number(f.seats)) { return false; }
  return true;
}

function makeCell(content) {
  var td = document.createElement('td');
  if (typeof content === 'string' || typeof content === 'number') {
    td.textContent = content;
  } else {
    td.appendChild(content);
  }
  return td;
}

function renderResults() {
  var filters = readFilters();
  var matches = find(TABLES.EVENTS, function (ev) { return eventMatches(ev, filters); });

  resultsBody.textContent = '';
  matches.forEach(function (ev) {
    var tr = document.createElement('tr');
    tr.appendChild(makeCell(ev.id));
    tr.appendChild(makeCell(ev.title));
    tr.appendChild(makeCell(ev.date));
    tr.appendChild(makeCell(ev.location));

    var badge = document.createElement('span');
    badge.className = 'badge badge-' + EventRules.categoryClass(ev.category);
    badge.textContent = ev.category;
    tr.appendChild(makeCell(badge));

    tr.appendChild(makeCell(ev.numberOfSeats));

    var link = document.createElement('a');
    link.className = 'btn btn-small';
    link.href = 'eventdetails.html?id=' + ev.id;
    link.textContent = 'View details';
    tr.appendChild(makeCell(link));

    resultsBody.appendChild(tr);
  });

  resultsCount.textContent = matches.length + (matches.length === 1 ? ' event found' : ' events found');
  resultsEmpty.hidden = matches.length !== 0;
  resultsWrap.hidden = matches.length === 0;
}

searchForm.addEventListener('submit', function (event) {
  event.preventDefault();
  renderResults();
});
searchForm.addEventListener('input', renderResults);
searchForm.addEventListener('change', renderResults);
/* reset clears the fields AFTER this event fires, so wait one tick */
searchForm.addEventListener('reset', function () {
  setTimeout(renderResults, 0);
});

renderResults();
