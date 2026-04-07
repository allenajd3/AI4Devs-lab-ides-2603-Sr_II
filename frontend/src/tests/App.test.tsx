import React from 'react';
import { render, screen } from '@testing-library/react';
import App from '../App';

beforeEach(() => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ message: 'Hola LTI!' }),
  }) as jest.Mock;
});

afterEach(() => {
  jest.restoreAllMocks();
});

test('muestra el panel del reclutador y la acción para añadir candidato', async () => {
  render(<App />);
  expect(
    screen.getByRole('heading', { name: /sistema de seguimiento de talento/i })
  ).toBeInTheDocument();
  expect(await screen.findByRole('button', { name: /añadir candidato/i })).toBeInTheDocument();
});
