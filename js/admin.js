// Panel de administración: login → tabla editable (original + feedback) → exportar.
import { CATEGORIES, SUBJECTS } from "./data.js";
import { STUDENTS } from "./students.js";
import { login, logout, onUser, loadAllFeedback, loadBase, seedBase } from "./firebase.js";
import { mergeCell, downloadDocx } from "./report.js";

const $ = (id) => document.getElementById(id);
let base = {}, feedback = [];

// ---- Sesión ----
console.log("admin.js cargado"); // primera línea del archivo

$("btn-login").onclick = async () => {
  try {
    await login($("email").value, $("pass").value);
  } catch (err) {
    console.error(err);
    $("login-msg").innerHTML = `<div class="toast err">Error: ${err.code}</div>`;
  }
};

async function refresh() {
  try {
    [base, feedback] = await Promise.all([loadBase(), loadAllFeedback()]);
  } catch (err) {
    console.error(err);
    $("summary").innerHTML = `<div class="toast err">Error al leer datos: ${err.code}</div>`;
    return;
  }
  $("seed").classList.toggle("hidden", Object.keys(base).length > 0);
  renderSummary();
  renderTable();
}
$("btn-logout").onclick = logout;
onUser((user) => {
  $("login").classList.toggle("hidden", !!user);
  $("panel").classList.toggle("hidden", !user);
  if (user) refresh();
});



$("btn-reload").onclick = refresh;
$("keep").onchange = renderTable;
$("seed-file").onchange = async (e) => {
  await seedBase(JSON.parse(await e.target.files[0].text()));
  refresh();
};

// ---- Vistas ----
function renderSummary() {
  const chips = SUBJECTS.map((s) => {
    const n = new Set(feedback.filter((f) => f.subject === s.id).map((f) => f.studentId)).size;
    return `<span class="chip ${n ? "on" : ""}">${s.label}: ${n}</span>`;
  });
  $("summary").innerHTML = `<strong>Feedback recibido (estudiantes por asignatura)</strong><br>${chips.join("")}`;
}

function renderTable() {
  const keep = $("keep").checked;
  const head = `<tr><th>N.º</th><th>Estudiante</th>${CATEGORIES.map((c) => `<th>${c.label}</th>`).join("")}</tr>`;
  const rows = STUDENTS.map((s) => `
    <tr data-id="${s.id}">
      <td>${s.n}</td>
      <td>${s.name}<br><span class="tag">${base[s.id]?.tag ?? ""}</span></td>
      ${CATEGORIES.map((c) => `<td><textarea data-cat="${c.id}">${mergeCell(s, base, feedback, c.id, keep)}</textarea></td>`).join("")}
    </tr>`);
  $("report").innerHTML = head + rows.join("");
}

// ---- Exportar lo que se ve en la tabla (incluye ediciones manuales) ----
$("btn-docx").onclick = () => {
  const rows = [...document.querySelectorAll("#report tr[data-id]")].map((tr) => {
    const student = STUDENTS.find((s) => s.id === tr.dataset.id);
    return {
      student,
      tag: base[student.id]?.tag ?? "",
      cells: [...tr.querySelectorAll("textarea")].map((t) => t.value.trim()),
    };
  });
  downloadDocx(rows);
};
