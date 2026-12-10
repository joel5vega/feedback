// Formulario público: elegir asignatura → llenar estudiantes → enviar.
import { SUBJECTS, CATEGORIES, subjectLabel } from "./data.js";
import { STUDENTS } from "./students.js";
import { saveFeedback } from "./firebase.js";

const $ = (id) => document.getElementById(id);
let subject = null;

// ---- Paso 1: menú de asignaturas ----
$("subjects").innerHTML = SUBJECTS.map((s) => `<button data-id="${s.id}">${s.label}</button>`).join("");
$("subjects").addEventListener("click", (e) => {
  const id = e.target.dataset.id;
  if (id) startSubject(id);
});

function startSubject(id) {
  subject = id;
  $("subject-title").textContent = subjectLabel(id);
  $("step-subject").classList.add("hidden");
  $("step-students").classList.remove("hidden");
  renderStudents();
  updateCount();
}

$("back").onclick = () => {
  $("step-students").classList.add("hidden");
  $("step-subject").classList.remove("hidden");
};

// ---- Paso 2: lista de estudiantes (acordeón) ----
function renderStudents() {
  $("msg").innerHTML = "";
  $("students").innerHTML = STUDENTS.map((s) => `
    <details class="student" data-id="${s.id}">
      <summary><span>${s.n}. ${s.name}</span><span class="dot"></span></summary>
      <div class="body">
        ${CATEGORIES.map((c) => `
          <label>${c.label} <small>· ${c.hint}</small></label>
          <textarea data-field="${c.id}" maxlength="800"></textarea>`).join("")}
      </div>
    </details>`).join("");
}

// Lee los estudiantes con al menos un campo lleno.
function collect() {
  return [...document.querySelectorAll("details.student")].flatMap((el) => {
    const fields = {};
    el.querySelectorAll("textarea").forEach((t) => {
      if (t.value.trim()) fields[t.dataset.field] = t.value.trim();
    });
    const student = STUDENTS.find((s) => s.id === el.dataset.id);
    return Object.keys(fields).length ? [{ student, fields }] : [];
  });
}

function updateCount() {
  const filled = new Set(collect().map((e) => e.student.id));
  document.querySelectorAll("details.student").forEach((el) => {
    el.querySelector(".dot").textContent = filled.has(el.dataset.id) ? "✓" : "";
  });
  $("count").textContent = `${filled.size} estudiante${filled.size === 1 ? "" : "s"}`;
  $("send").disabled = filled.size === 0;
}
$("students").addEventListener("input", updateCount);

// ---- Envío ----
$("send").onclick = async () => {
  const entries = collect();
  $("send").disabled = true;
  try {
    await saveFeedback(subject, $("teacher").value.trim(), entries);
    $("msg").innerHTML = `<div class="toast">✓ Enviado (${entries.length}). Puedes seguir editando y reenviar: se actualiza.</div>`;
  } catch (err) {
    console.error(err);
    $("msg").innerHTML = `<div class="toast err">No se pudo enviar. Revisa tu conexión e inténtalo de nuevo.</div>`;
  }
  $("send").disabled = false;
};
