// Formulario público: asignatura → estudiantes → resumen → enviar → inicio.
import { SUBJECTS, CATEGORIES, subjectLabel } from "./data.js";
import { STUDENTS } from "./students.js";
import { saveFeedback } from "./firebase.js";

const $ = (id) => document.getElementById(id);
const STEPS = ["step-subject", "step-students", "step-summary", "step-done"];
let subject = null;
let homeTimer = null;

// Muestra un solo paso a la vez.
const show = (id) => STEPS.forEach((s) => $(s).classList.toggle("hidden", s !== id));
const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// ---- Paso 1: menú de asignaturas ----
$("subjects").innerHTML = SUBJECTS.map((s) => `<button data-id="${s.id}">${s.label}</button>`).join("");
$("subjects").addEventListener("click", (e) => {
  if (e.target.dataset.id) startSubject(e.target.dataset.id);
});

function startSubject(id) {
  subject = id;
  $("subject-title").textContent = subjectLabel(id);
  renderStudents();
  updateCount();
  show("step-students");
}
$("back").onclick = () => show("step-subject");

// ---- Paso 2: lista de estudiantes (acordeón) ----
function renderStudents() {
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

// Estudiantes con al menos un campo lleno.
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

// ---- Paso 3: resumen antes de enviar ----
$("send").onclick = () => {
  const entries = collect();
  $("summary-sub").textContent =
    `${subjectLabel(subject)} · ${entries.length} estudiante${entries.length === 1 ? "" : "s"}`;
  $("summary-list").innerHTML = entries.map(({ student, fields }) => `
    <div class="card">
      <strong>${student.n}. ${student.name}</strong>
      ${CATEGORIES.filter((c) => fields[c.id]).map((c) =>
        `<div class="muted"><b>${c.label}:</b> ${esc(fields[c.id])}</div>`).join("")}
    </div>`).join("");
  $("msg").innerHTML = "";
  show("step-summary");
};

$("add-more").onclick = () => show("step-students"); // conserva lo ya escrito

// ---- Envío ----
$("confirm").onclick = async () => {
  $("confirm").disabled = true;
  try {
    await saveFeedback(subject, $("teacher").value.trim(), collect());
    show("step-done");
    homeTimer = setTimeout(goHome, 4000);
  } catch (err) {
    console.error(err);
    $("msg").innerHTML = `<div class="toast err">No se pudo enviar. Revisa tu conexión e inténtalo de nuevo.</div>`;
  }
  $("confirm").disabled = false;
};

// ---- Volver al inicio ----
function goHome() {
  clearTimeout(homeTimer);
  subject = null;
  show("step-subject");
}
$("go-home").onclick = goHome;