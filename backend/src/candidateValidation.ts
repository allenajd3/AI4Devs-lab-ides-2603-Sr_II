const EMAIL_RE =
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const LIMITS = {
  firstName: 100,
  lastName: 100,
  email: 255,
  phone: 50,
  address: 500,
  education: 2000,
  workExperience: 2000,
} as const;

export type CandidateFields = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  education: string;
  workExperience: string;
};

export function parseCandidateBody(body: Record<string, unknown>): CandidateFields {
  const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
  return {
    firstName: str(body.firstName),
    lastName: str(body.lastName),
    email: str(body.email),
    phone: str(body.phone),
    address: str(body.address),
    education: str(body.education),
    workExperience: str(body.workExperience),
  };
}

export function validateCandidateFields(fields: CandidateFields): string[] {
  const errors: string[] = [];
  const req = (
    key: keyof typeof LIMITS,
    label: string,
    value: string
  ) => {
    if (!value) errors.push(`${label} es obligatorio.`);
    else if (value.length > LIMITS[key])
      errors.push(`${label} no puede superar ${LIMITS[key]} caracteres.`);
  };

  req('firstName', 'El nombre', fields.firstName);
  req('lastName', 'El apellido', fields.lastName);
  req('email', 'El correo', fields.email);
  if (fields.email && !EMAIL_RE.test(fields.email)) {
    errors.push('El correo electrónico no tiene un formato válido.');
  }
  req('phone', 'El teléfono', fields.phone);
  req('address', 'La dirección', fields.address);
  req('education', 'La educación', fields.education);
  req('workExperience', 'La experiencia laboral', fields.workExperience);

  return errors;
}
