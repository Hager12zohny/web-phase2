/* ==========================================================================
   Member 3 — Events list (User only). Every card is built from the events
   table. Uses textContent so user-entered text can never inject HTML.
   ========================================================================== */

var eventsGrid = document.getElementById('events-grid');
var eventsCount = document.getElementById('events-count');
var eventsEmpty = document.getElementById('events-empty');

function makeNode(tag, className, text) {
  var node = document.createElement(tag);
  if (className) { node.className = className; }
  if (text !== undefined) { node.textContent = text; }
  return node;
}

function addLine(parent, label, value) {
  var p = makeNode('p');
  p.appendChild(makeNode('strong', '', label + ' '));
  p.appendChild(document.createTextNode(value));
  parent.appendChild(p);
}

function buildEventCard(ev) {
  var cls = EventRules.categoryClass(ev.category);
  var card = makeNode('article', 'event-card');

  var img = makeNode('div', 'card-img img-' + cls);
  img.appendChild(makeNode('span', 'tag', ev.category));
  card.appendChild(img);

  var body = makeNode('div', 'event-card-body');
  body.appendChild(makeNode('h3', '', ev.title));
  addLine(body, 'Date:', ev.date + (EventRules.isPast(ev) ? ' (past)' : ''));
  addLine(body, 'Location:', ev.location);
  addLine(body, 'Category:', ev.category);
  addLine(body, 'Seats:', EventRules.remainingSeats(ev) + ' left of ' + ev.numberOfSeats);

  var link = makeNode('a', 'btn btn-small', 'View details');
  link.href = 'eventdetails.html?id=' + ev.id;
  body.appendChild(link);

  card.appendChild(body);
  return card;
}

function showEvents() {
  var events = getAll(TABLES.EVENTS).slice().sort(function (a, b) {
    return a.date < b.date ? -1 : (a.date > b.date ? 1 : 0);
  });

  eventsGrid.textContent = '';
  events.forEach(function (ev) {
    eventsGrid.appendChild(buildEventCard(ev));
  });

  eventsCount.textContent = events.length + (events.length === 1 ? ' event' : ' events');
  eventsEmpty.hidden = events.length !== 0;
}

showEvents();
