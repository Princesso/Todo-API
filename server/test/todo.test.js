const { test, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const knex = require('../db/knex');
const app = require('../app');

let server;
let baseUrl;

before(async () => {
  await knex.migrate.latest();
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', resolve);
  });
  baseUrl = 'http://127.0.0.1:' + server.address().port;
});

beforeEach(async () => {
  await knex('todotable').del();
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await knex.destroy();
});

function postTodo(fields) {
  return fetch(baseUrl + '/todo/new', {
    method: 'POST',
    redirect: 'manual',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(fields).toString()
  });
}

test('GET / renders the home page', async () => {
  const res = await fetch(baseUrl + '/');
  assert.equal(res.status, 200);
  assert.match(await res.text(), /Welcome to Express/);
});

test('GET /stylesheets/style.css serves the local stylesheet', async () => {
  const res = await fetch(baseUrl + '/stylesheets/style.css');
  assert.equal(res.status, 200);
});

test('GET /todo lists stored todos', async () => {
  await knex('todotable').insert({ title: 'eat food', priority: 1, date: new Date() });
  const res = await fetch(baseUrl + '/todo');
  assert.equal(res.status, 200);
  assert.match(await res.text(), /eat food/);
});

test('GET /todo/new renders a form that posts to /todo/new', async () => {
  const res = await fetch(baseUrl + '/todo/new');
  const html = await res.text();
  assert.equal(res.status, 200);
  assert.match(html, /action="\/todo\/new"/);
  assert.match(html, /method="post"/);
  assert.match(html, /name="title"/);
  assert.match(html, /name="priority"/);
});

test('POST /todo/new saves a valid todo and redirects to /todo', async () => {
  const res = await postTodo({ title: 'Buy milk', description: '2 litres', priority: '2' });
  assert.equal(res.status, 303);
  assert.equal(res.headers.get('location'), '/todo');

  const rows = await knex('todotable').select('title', 'description', 'priority', 'done');
  assert.equal(rows.length, 1);
  assert.equal(rows[0].title, 'Buy milk');
  assert.equal(rows[0].description, '2 litres');
  assert.equal(rows[0].priority, 2);
  assert.equal(rows[0].done, false);
});

test('POST /todo/new rejects an empty title', async () => {
  const res = await postTodo({ title: '   ', priority: '1' });
  assert.equal(res.status, 400);
  assert.match(await res.text(), /title/);
  const [{ count }] = await knex('todotable').count();
  assert.equal(Number(count), 0);
});

test('POST /todo/new rejects a priority outside 1 to 6', async () => {
  const res = await postTodo({ title: 'Too urgent', priority: '9' });
  assert.equal(res.status, 400);
  const [{ count }] = await knex('todotable').count();
  assert.equal(Number(count), 0);
});

test('POST /todo/new escapes submitted values when re-rendering errors', async () => {
  const res = await postTodo({ title: '<script>alert(1)</script>', priority: 'abc' });
  const html = await res.text();
  assert.equal(res.status, 400);
  assert.doesNotMatch(html, /<script>/);
});

test('unknown routes return 404', async () => {
  const res = await fetch(baseUrl + '/does-not-exist');
  assert.equal(res.status, 404);
});
