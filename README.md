# Feedback 5to A

## Estructura
- `index.html` + `js/form.js` → formulario público (asignatura → estudiantes → enviar)
- `admin.html` + `js/admin.js` → login, tabla editable y descarga .docx
- `js/report.js` → fusión feedback/original y generación del Word
- `js/firebase.js` → única capa que toca Firebase
- `js/data.js` (asignaturas y categorías) · `js/students.js` (solo nombres) · `js/config.js` (tu Firebase)
- `firestore.rules` → reglas de seguridad
- `original.json` → texto actual del informe. **NO lo subas al repositorio.**

## Puesta en marcha
1. Firebase Console → crear proyecto → **Firestore** (modo producción) y **Authentication → Email/contraseña**.
2. Authentication → Users → agrega tu usuario (correo + contraseña).
3. Pega tu config en `js/config.js`; pega `firestore.rules` en Firestore → Reglas (cambia `TU_CORREO@gmail.com`).
4. Sube la carpeta a GitHub Pages (o prueba local: `python3 -m http.server` y abre `localhost:8000`).
   Authentication → Settings → Authorized domains: agrega `tuusuario.github.io`.
5. Entra a `admin.html`, ingresa y sube `original.json` (una sola vez).
6. Comparte `index.html` con los docentes.
