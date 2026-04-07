import express from 'express';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { randomUUID } from 'crypto';
import { Prisma } from '@prisma/client';
import { prisma } from '../prisma';
import { parseCandidateBody, validateCandidateFields } from '../candidateValidation';

const CV_MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED_MIME = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

const uploadsRoot = path.join(__dirname, '..', '..', 'uploads', 'cvs');
fs.mkdirSync(uploadsRoot, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsRoot),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = ext === '.pdf' || ext === '.docx' ? ext : '';
    cb(null, `${randomUUID()}${safeExt || '.bin'}`);
  },
});

function cvFileFilter(
  _req: express.Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
): void {
  const ext = path.extname(file.originalname).toLowerCase();
  const okMime = ALLOWED_MIME.has(file.mimetype);
  const okExt = ext === '.pdf' || ext === '.docx';
  if (okMime && okExt) {
    cb(null, true);
    return;
  }
  cb(new Error('INVALID_CV_TYPE'));
}

const upload = multer({
  storage,
  limits: { fileSize: CV_MAX_BYTES },
  fileFilter: cvFileFilter,
});

const router = express.Router();

router.post(
  '/',
  (req, res, next) => {
    upload.single('cv')(req, res, (err) => {
      if (!err) {
        next();
        return;
      }
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          res.status(400).json({
            error: 'El archivo supera el tamaño máximo permitido (10 MB).',
          });
          return;
        }
        res.status(400).json({ error: 'No se pudo procesar el archivo adjunto.' });
        return;
      }
      if (err.message === 'INVALID_CV_TYPE') {
        res.status(400).json({
          error: 'Solo se permiten archivos PDF o DOCX.',
        });
        return;
      }
      next(err);
    });
  },
  async (req, res, next) => {
    try {
      const fields = parseCandidateBody(req.body as Record<string, unknown>);
      const validationErrors = validateCandidateFields(fields);
      if (validationErrors.length > 0) {
        if (req.file?.path) {
          fs.unlink(req.file.path, () => undefined);
        }
        res.status(400).json({ errors: validationErrors });
        return;
      }

      let cvOriginalName: string | null = null;
      let cvStoredPath: string | null = null;
      let cvMimeType: string | null = null;

      if (req.file) {
        cvOriginalName = req.file.originalname;
        cvStoredPath = req.file.filename;
        cvMimeType = req.file.mimetype;
      }

      try {
        const candidate = await prisma.candidate.create({
          data: {
            firstName: fields.firstName,
            lastName: fields.lastName,
            email: fields.email,
            phone: fields.phone,
            address: fields.address,
            education: fields.education,
            workExperience: fields.workExperience,
            cvOriginalName,
            cvStoredPath,
            cvMimeType,
          },
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            createdAt: true,
          },
        });

        res.status(201).json({
          message: 'El candidato fue añadido al sistema.',
          candidate,
        });
      } catch (e) {
        if (req.file?.path) {
          fs.unlink(req.file.path, () => undefined);
        }
        if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
          res.status(409).json({
            error: 'Ya existe un candidato con ese correo electrónico.',
          });
          return;
        }
        next(e);
      }
    } catch (e) {
      next(e);
    }
  }
);

export default router;
