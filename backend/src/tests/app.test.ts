import request from 'supertest';
import { app } from '../index';

describe('GET /', () => {
  it('responde con saludo LTI', async () => {
    const response = await request(app).get('/');
    expect(response.statusCode).toBe(200);
    expect(response.text).toBe('Hola LTI!');
  });
});

describe('GET /api/hello', () => {
  it('devuelve JSON con mensaje', async () => {
    const response = await request(app).get('/api/hello');
    expect(response.statusCode).toBe(200);
    expect(response.body).toEqual({ message: 'Hola LTI!' });
  });
});
