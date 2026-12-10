// Catálogos fijos: asignaturas y las 4 categorías del informe.
export const SUBJECTS = [
  { id: "lenguaje",   label: "Lenguaje" },
  { id: "sociales",   label: "Ciencias Sociales" },
  { id: "naturales",  label: "Ciencias Naturales" },
  { id: "matematica", label: "Matemática" },
  { id: "religion",   label: "Religión" },
  { id: "aymara",     label: "Aymara" },
  { id: "tecnica",    label: "Técnica Tecnológica" },
  { id: "artes",      label: "Artes Plásticas" },
  { id: "edfisica",   label: "Educación Física" },
  { id: "ingles",     label: "Inglés" },
  { id: "musica",     label: "Música" },
];

export const CATEGORIES = [
  { id: "academico",     label: "Área académica y cognitiva",      hint: "Logros y aspectos a reforzar" },
  { id: "conductual",    label: "Área conductual y socioemocional", hint: "Normas, autonomía y convivencia" },
  { id: "familia",       label: "Vínculo con la familia",           hint: "Compromiso y comunicación" },
  { id: "observaciones", label: "Observaciones y recomendaciones",  hint: "Estrategias y seguimiento" },
];

export const subjectLabel = (id) => SUBJECTS.find((s) => s.id === id)?.label ?? id;
