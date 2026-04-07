import path from 'path';
import fs from 'fs';
import request from 'supertest';
import { app } from '../index';
import { prisma } from '../prisma';

const samplePdf = path.join(__dirname, 'fixtures', 'sample.pdf');

function candidateFields(email: string) {
  return {
    firstName: 'Ana',
    lastName: 'García',
    email,
    phone: '+34 600 000 000',
    address: 'Calle Principal 1, Madrid',
    education: 'Grado en Informática',
    workExperience: '2 años como desarrolladora',
  };
}

describe('POST /api/candidates', () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('rechaza cuerpo incompleto con 400', async () => {
    const res = await request(app)
      .post('/api/candidates')
      .field('firstName', '')
      .field('lastName', 'X')
      .field('email', 'bad')
      .field('phone', '')
      .field('address', '')
      .field('education', '')
      .field('workExperience', '');

    expect(res.statusCode).toBe(400);
    expect(Array.isArray(res.body.errors)).toBe(true);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  it('rechaza correo con formato inválido', async () => {
    const res = await request(app)
      .post('/api/candidates')
      .field('firstName', 'Ana')
      .field('lastName', 'García')
      .field('email', 'no-es-correo')
      .field('phone', '600')
      .field('address', 'Calle 1')
      .field('education', 'Grado')
      .field('workExperience', '1 año');

    expect(res.statusCode).toBe(400);
    expect(res.body.errors.some((e: string) => /correo/i.test(e))).toBe(true);
  });

  it('rechaza adjuntos que no son PDF ni DOCX', async () => {
    const res = await request(app)
      .post('/api/candidates')
      .field('firstName', 'Ana')
      .field('lastName', 'García')
      .field('email', `ana-${Date.now()}@example.test`)
      .field('phone', '600')
      .field('address', 'Calle 1')
      .field('education', 'Grado')
      .field('workExperience', '1 año')
      .attach('cv', Buffer.from('plain'), 'notcv.txt');

    expect(res.statusCode).toBe(400);
    expect(res.body.error).toMatch(/PDF|DOCX/i);
  });

  it('crea candidato sin CV y devuelve 201', async () => {
    const email = `cand-${Date.now()}@example.test`;
    const res = await request(app)
      .post('/api/candidates')
      .field('firstName', candidateFields(email).firstName)
      .field('lastName', candidateFields(email).lastName)
      .field('email', email)
      .field('phone', candidateFields(email).phone)
      .field('address', candidateFields(email).address)
      .field('education', candidateFields(email).education)
      .field('workExperience', candidateFields(email).workExperience);

    expect(res.statusCode).toBe(201);
    expect(res.body.message).toMatch(/añadido al sistema/i);
    expect(res.body.candidate.email).toBe(email);

    await prisma.candidate.delete({ where: { email } });
  });

  it('crea candidato con PDF adjunto', async () => {
    const email = `cand-pdf-${Date.now()}@example.test`;
    const res = await request(app)
      .post('/api/candidates')
      .field('firstName', 'Luis')
      .field('lastName', 'Pérez')
      .field('email', email)
      .field('phone', '611 111 111')
      .field('address', 'Av. Central 2')
      .field('education', 'Máster')
      .field('workExperience', '5 años')
      .attach('cv', samplePdf);

    expect(res.statusCode).toBe(201);
    const row = await prisma.candidate.findUnique({ where: { email } });
    expect(row?.cvStoredPath).toBeTruthy();
    expect(row?.cvOriginalName).toBeTruthy();
    const diskPath = path.join(
      __dirname,
      '..',
      '..',
      'uploads',
      'cvs',
      row!.cvStoredPath!
    );
    expect(fs.existsSync(diskPath)).toBe(true);
    fs.unlinkSync(diskPath);
    await prisma.candidate.delete({ where: { email } });
  });

  it('devuelve 409 si el correo ya existe', async () => {
    const email = `dup-${Date.now()}@example.test`;
    const fields = candidateFields(email);

    const first = await request(app).post('/api/candidates').field('firstName', fields.firstName).field('lastName', fields.lastName).field('email', fields.email).field('phone', fields.phone).field('address', fields.address).field('education', fields.education).field('workExperience', fields.workExperience);
    expect(first.statusCode).toBe(201);

    const second = await request(app).post('/api/candidates').field('firstName', 'Otro').field('lastName', 'Nombre').field('email', fields.email).field('phone', '622').field('address', 'X').field('education', 'Y').field('workExperience', 'Z');

    expect(second.statusCode).toBe(409);
    expect(second.body.error).toMatch(/correo/i);

    await prisma.candidate.delete({ where: { email } });
  });
});
