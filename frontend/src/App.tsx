import React, { useEffect, useState } from 'react';
import './App.css';

/** En Windows el proxy de CRA a localhost:3010 a veces falla; 127.0.0.1 suele ir bien. */
const apiBase = (process.env.REACT_APP_API_URL ?? 'http://127.0.0.1:3010').replace(/\/$/, '');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type View = 'dashboard' | 'form';

function App() {
  const [view, setView] = useState<View>('dashboard');
  const [backendMessage, setBackendMessage] = useState<string | null>(null);
  const [backendError, setBackendError] = useState<string | null>(null);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [education, setEducation] = useState('');
  const [workExperience, setWorkExperience] = useState('');
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [cvInputKey, setCvInputKey] = useState(0);

  const [clientErrors, setClientErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`${apiBase}/api/hello`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<{ message: string }>;
      })
      .then((data) => {
        if (!cancelled) {
          setBackendMessage(data.message);
          setBackendError(null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setBackendMessage(null);
          setBackendError(
            `No se pudo contactar con el API en ${apiBase}. Arranca el backend (npm run dev en la carpeta backend) y comprueba el puerto 3010.`
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const validateClient = (): boolean => {
    const errs: string[] = [];
    if (!firstName.trim()) errs.push('El nombre es obligatorio.');
    if (!lastName.trim()) errs.push('El apellido es obligatorio.');
    if (!email.trim()) errs.push('El correo electrónico es obligatorio.');
    else if (!EMAIL_RE.test(email.trim())) errs.push('El correo electrónico no tiene un formato válido.');
    if (!phone.trim()) errs.push('El teléfono es obligatorio.');
    if (!address.trim()) errs.push('La dirección es obligatoria.');
    if (!education.trim()) errs.push('La educación es obligatoria.');
    if (!workExperience.trim()) errs.push('La experiencia laboral es obligatoria.');
    setClientErrors(errs);
    return errs.length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormSuccess(null);
    setFormError(null);
    if (!validateClient()) return;

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('firstName', firstName.trim());
      fd.append('lastName', lastName.trim());
      fd.append('email', email.trim());
      fd.append('phone', phone.trim());
      fd.append('address', address.trim());
      fd.append('education', education.trim());
      fd.append('workExperience', workExperience.trim());
      if (cvFile) fd.append('cv', cvFile);

      const res = await fetch(`${apiBase}/api/candidates`, {
        method: 'POST',
        body: fd,
      });

      const data = (await res.json().catch(() => ({}))) as {
        message?: string;
        errors?: string[];
        error?: string;
      };

      if (res.ok) {
        const msg = data.message ?? 'El candidato fue añadido al sistema.';
        setFirstName('');
        setLastName('');
        setEmail('');
        setPhone('');
        setAddress('');
        setEducation('');
        setWorkExperience('');
        setCvFile(null);
        setCvInputKey((k) => k + 1);
        setClientErrors([]);
        setFormError(null);
        setFormSuccess(msg);
        return;
      }

      if (res.status === 400 && Array.isArray(data.errors)) {
        setFormError(data.errors.join(' '));
        return;
      }
      if (data.error) {
        setFormError(data.error);
        return;
      }
      setFormError(`No se pudo completar el alta (código ${res.status}). Inténtelo de nuevo.`);
    } catch {
      setFormError(
        'Fallo de conexión con el servidor. Compruebe su red y que el backend esté en marcha.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <p className="App-eyebrow">LTI · ATS</p>
        <h1 className="App-title">Sistema de seguimiento de talento</h1>
        <p className="App-subtitle">
          Panel del reclutador: gestión de candidatos y procesos de selección.
        </p>

        {view === 'dashboard' && (
          <div className="App-dashboard">
            <div className="App-status" role="status">
              {backendError && <p className="App-status-error">{backendError}</p>}
              {backendMessage && (
                <p className="App-status-ok">
                  API disponible: <strong>{backendMessage}</strong>
                </p>
              )}
              {!backendMessage && !backendError && (
                <p className="App-status-loading">Comprobando API…</p>
              )}
            </div>
            <button
              type="button"
              className="App-btn App-btn-primary"
              onClick={() => {
                setView('form');
                setFormSuccess(null);
                setFormError(null);
                setClientErrors([]);
              }}
            >
              Añadir candidato
            </button>
          </div>
        )}

        {view === 'form' && (
          <div className="App-form-wrap">
            <button
              type="button"
              className="App-btn App-btn-ghost App-back"
              onClick={() => {
                setView('dashboard');
                setClientErrors([]);
                setFormError(null);
              }}
            >
              Volver al panel
            </button>

            <h2 className="App-form-title">Nuevo candidato</h2>
            <p className="App-form-hint">
              Complete los datos. Puede adjuntar un CV en PDF o DOCX (opcional, máx. 10 MB).
            </p>

            <div className="App-feedback" aria-live="polite" aria-atomic="true">
              {formSuccess && (
                <p className="App-status-ok" role="status">
                  {formSuccess}
                </p>
              )}
              {(formError || clientErrors.length > 0) && (
                <div className="App-alert" role="alert">
                  {formError && <p>{formError}</p>}
                  {!formError &&
                    clientErrors.map((err) => (
                      <p key={err}>{err}</p>
                    ))}
                </div>
              )}
            </div>

            <form className="App-form" onSubmit={handleSubmit} noValidate>
              <div className="App-field">
                <label htmlFor="firstName">Nombre</label>
                <input
                  id="firstName"
                  name="firstName"
                  type="text"
                  autoComplete="given-name"
                  value={firstName}
                  onChange={(ev) => setFirstName(ev.target.value)}
                  required
                />
              </div>
              <div className="App-field">
                <label htmlFor="lastName">Apellido</label>
                <input
                  id="lastName"
                  name="lastName"
                  type="text"
                  autoComplete="family-name"
                  value={lastName}
                  onChange={(ev) => setLastName(ev.target.value)}
                  required
                />
              </div>
              <div className="App-field">
                <label htmlFor="email">Correo electrónico</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(ev) => setEmail(ev.target.value)}
                  required
                />
              </div>
              <div className="App-field">
                <label htmlFor="phone">Teléfono</label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(ev) => setPhone(ev.target.value)}
                  required
                />
              </div>
              <div className="App-field">
                <label htmlFor="address">Dirección</label>
                <textarea
                  id="address"
                  name="address"
                  rows={2}
                  autoComplete="street-address"
                  value={address}
                  onChange={(ev) => setAddress(ev.target.value)}
                  required
                />
              </div>
              <div className="App-field">
                <label htmlFor="education">Educación</label>
                <textarea
                  id="education"
                  name="education"
                  rows={3}
                  value={education}
                  onChange={(ev) => setEducation(ev.target.value)}
                  required
                />
              </div>
              <div className="App-field">
                <label htmlFor="workExperience">Experiencia laboral</label>
                <textarea
                  id="workExperience"
                  name="workExperience"
                  rows={3}
                  value={workExperience}
                  onChange={(ev) => setWorkExperience(ev.target.value)}
                  required
                />
              </div>
              <div className="App-field">
                <label htmlFor="cv">CV (PDF o DOCX)</label>
                <input
                  key={cvInputKey}
                  id="cv"
                  name="cv"
                  type="file"
                  accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={(ev) => setCvFile(ev.target.files?.[0] ?? null)}
                />
              </div>
              <div className="App-form-actions">
                <button type="submit" className="App-btn App-btn-primary" disabled={submitting}>
                  {submitting ? 'Enviando…' : 'Registrar candidato'}
                </button>
              </div>
            </form>
          </div>
        )}
      </header>
    </div>
  );
}

export default App;
