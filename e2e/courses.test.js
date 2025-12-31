const request = require('supertest');

const BASE_URL = 'http://localhost:9303';

describe('Smoke test', () => {
  test('API is reachable and returns array', async () => {
    const res = await request(BASE_URL).get('/courses');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});

describe('Positive tests', () => {
  test('Default pagination returns 2 items', async () => {
    const res = await request(BASE_URL).get('/courses');
    expect(res.body.length).toBe(2);
  });

  test('Limit parameter works', async () => {
    const res = await request(BASE_URL).get('/courses?limit=3');
    expect(res.body.length).toBe(3);
  });

  test('Page parameter returns next items', async () => {
    const resPage0 = await request(BASE_URL).get('/courses?page=0&limit=2');
    const resPage1 = await request(BASE_URL).get('/courses?page=1&limit=2');
    expect(resPage0.body).not.toEqual(resPage1.body);
  });

  test('Sort ascending', async () => {
    const res = await request(BASE_URL).get('/courses?sort=asc');
    const ids = res.body.map(c => c.id);
    const sorted = [...ids].sort((a,b)=>a-b);
    expect(ids).toEqual(sorted); // здесь тест провалится из-за бага в API
  });

  test('Sort descending', async () => {
    const res = await request(BASE_URL).get('/courses?sort=desc');
    const ids = res.body.map(c => c.id);
    const sorted = [...ids].sort((a,b)=>b-a);
    expect(ids).toEqual(sorted); // здесь тест провалится из-за бага в API
  });
});

describe('Negative / edge case tests', () => {
  test('Limit exceeds max', async () => {
    const res = await request(BASE_URL).get('/courses?limit=20');
    expect(res.body.length).toBeLessThanOrEqual(10);
  });

  test('Negative page', async () => {
    const res = await request(BASE_URL).get('/courses?page=-1');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test('Unknown sort value', async () => {
    const res = await request(BASE_URL).get('/courses?sort=random');
    expect(res.statusCode).toBe(200);
  });

  test('Limit zero', async () => {
    const res = await request(BASE_URL).get('/courses?limit=0');
    expect(Array.isArray(res.body)).toBe(true);
  });
});
