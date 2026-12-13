// Estado global de la aplicación
const state = {
  studentName: "",
  unlockedLevels: [1],
  completedLevels: [],
  lastScore: 0
};

// Banco de 10 preguntas oficiales (1 punto cada una)
const examQuestions = [
  {
    q: "1. ¿Qué eje representa la altura (elevación vertical) en el sistema de coordenadas de Blender?",
    options: ["Eje X (Rojo)", "Eje Y (Verde)", "Eje Z (Azul)"],
    answer: 2
  },
  {
    q: "2. ¿Cuál es la unidad geométrica mínima en el espacio 3D definida por coordenadas (X, Y, Z)?",
    options: ["Vértice (Vertex)", "Arista (Edge)", "Cara (Face)"],
    answer: 0
  },
  {
    q: "3. ¿Cuántos vértices conecta exactamente una arista (Edge)?",
    options: ["1 vértice", "2 vértices", "4 vértices"],
    answer: 1
  },
  {
    q: "4. ¿Qué tipo de polígono de 4 lados es considerado el estándar ideal para una topología limpia y subdivisión?",
    options: ["N-Gon", "Quad", "Tri"],
    answer: 1
  },
  {
    q: "5. En modelado de precisión tipo CAD, ¿qué secuencia de teclas desplaza un objeto exactamente 10 unidades en el eje Y?",
    options: ["G + Y + 10", "R + Y + 10", "S + X + 10"],
    answer: 0
  },
  {
    q: "6. ¿Para qué sirve el atajo Ctrl + A (Apply Scale/Rotation) antes de aplicar biseles en Blender?",
    options: [
      "Para eliminar todos los vértices duplicados",
      "Para restablecer la escala a (1,1,1) y evitar chaflanes deformados",
      "Para cambiar al modo de renderizado"
    ],
    answer: 1
  },
  {
    q: "7. ¿Qué caracteriza al flujo de trabajo 'No Destructivo' en Blender?",
    options: [
      "Permite editar parámetros de modificadores en tiempo real sin alterar la malla base original",
      "Borra el historial de acciones para ahorrar memoria RAM",
      "Convierte automáticamente todas las mallas a triángulos"
    ],
    answer: 0
  },
  {
    q: "8. ¿Qué modificador permite redondear o achaflanar aristas vivas con segmentos controlados?",
    options: ["Solidify", "Mirror", "Bevel"],
    answer: 2
  },
  {
    q: "9. ¿Qué modo del modificador Boolean se utiliza para restar un volumen y perforar un agujero en una pieza?",
    options: ["Union", "Difference", "Intersect"],
    answer: 1
  },
  {
    q: "10. Si tienes una superficie plana sin grosor (2D) y necesitas darle un espesor milimétrico uniforme para impresión 3D, ¿qué modificador aplicas?",
    options: ["Solidify", "Array", "Wireframe"],
    answer: 0
  }
];

// Referencias DOM
const themeToggleBtn = document.getElementById("theme-toggle");
const registerForm = document.getElementById("register-form");
const studentNameInput = document.getElementById("student-name");
const nameError = document.getElementById("name-error");
const welcomeScreen = document.getElementById("welcome-screen");
const learningScreen = document.getElementById("learning-screen");
const studentPill = document.getElementById("student-pill");
const displayStudentName = document.getElementById("display-student-name");

// 1. Alternar Tema Oscuro / Claro
themeToggleBtn.addEventListener("click", () => {
  const html = document.documentElement;
  const current = html.getAttribute("data-theme");
  const next = current === "dark" ? "light" : "dark";
  html.setAttribute("data-theme", next);
  themeToggleBtn.textContent = next === "dark" ? "☀️" : "🌙";
});

// 2. Registro y Validación de Nombre Completo
registerForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const rawName = studentNameInput.value.trim();

  if (rawName.length < 5 || !rawName.includes(" ")) {
    nameError.textContent = "Por favor, ingresa tu nombre y apellido completos (ej. Juan Pérez).";
    studentNameInput.focus();
    return;
  }

  nameError.textContent = "";
  state.studentName = rawName;
  displayStudentName.textContent = rawName;
  studentPill.classList.remove("hidden");

  welcomeScreen.classList.add("hidden");
  learningScreen.classList.remove("hidden");
  renderExam();
});

// 3. Navegación entre Pestañas / Niveles
document.querySelectorAll(".step-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (btn.disabled) return;
    switchPanel(btn.dataset.target, btn);
  });
});

function switchPanel(targetId, activeTabBtn) {
  document.querySelectorAll(".module-panel").forEach((panel) => {
    panel.classList.add("hidden");
  });
  document.querySelectorAll(".step-btn").forEach((b) => {
    b.classList.remove("active");
  });

  document.getElementById(targetId).classList.remove("hidden");
  if (activeTabBtn) activeTabBtn.classList.add("active");
}

// 4. Mini-Actividades Interactivas por Nivel
document.querySelectorAll(".mini-quiz").forEach((quiz) => {
  const level = parseInt(quiz.dataset.level, 10);
  const buttons = quiz.querySelectorAll(".opt-btn");
  const feedback = document.getElementById(`fb-${level}`);

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const isCorrect = btn.dataset.correct === "true";

      buttons.forEach((b) => b.classList.remove("correct", "wrong"));

      if (isCorrect) {
        btn.classList.add("correct");
        feedback.style.color = "var(--success)";

        if (!state.completedLevels.includes(level)) {
          state.completedLevels.push(level);
        }

        const currentTab = document.getElementById(`tab-${level}`);
        currentTab.classList.add("completed");

        if (level < 3) {
          const nextLevel = level + 1;
          unlockTab(`tab-${nextLevel}`, nextLevel);
          feedback.textContent = `✅ ¡Correcto! Has desbloqueado el Nivel ${nextLevel}. Haz clic en la pestaña superior para continuar.`;
        } else {
          unlockTab("tab-exam", "📝");
          feedback.textContent = "✅ ¡Excelente! Has completado los 3 niveles teóricos. La Evaluación Final (10 pts) ya está desbloqueada.";
        }
      } else {
        btn.classList.add("wrong");
        feedback.style.color = "var(--danger)";
        feedback.textContent = "❌ Respuesta incorrecta. Revisa la teoría superior e inténtalo nuevamente.";
      }
    });
  });
});

function unlockTab(tabId, badgeSymbol) {
  const tab = document.getElementById(tabId);
  tab.disabled = false;
  tab.classList.remove("locked");
  tab.querySelector(".step-num").textContent = badgeSymbol;
}

// 5. Renderizar Examen de 10 Preguntas
function renderExam() {
  const container = document.getElementById("questions-container");
  container.innerHTML = "";

  examQuestions.forEach((item, index) => {
    const qDiv = document.createElement("div");
    qDiv.className = "exam-q-card";

    const title = document.createElement("p");
    title.className = "exam-q-title";
    title.textContent = item.q;
    qDiv.appendChild(title);

    item.options.forEach((optText, optIndex) => {
      const label = document.createElement("label");
      label.className = "radio-label";

      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = `question-${index}`;
      radio.value = optIndex;
      radio.required = true;

      const span = document.createElement("span");
      span.textContent = optText;

      label.appendChild(radio);
      label.appendChild(span);
      qDiv.appendChild(label);
    });

    container.appendChild(qDiv);
  });
}

// 6. Calificar Examen Final
const examForm = document.getElementById("exam-form");
const resultBox = document.getElementById("result-box");
const resultBadge = document.getElementById("result-badge");
const resultScore = document.getElementById("result-score");
const resultMessage = document.getElementById("result-message");
const downloadPdfBtn = document.getElementById("download-pdf-btn");
const retryExamBtn = document.getElementById("retry-exam-btn");

examForm.addEventListener("submit", (e) => {
  e.preventDefault();
  let score = 0;

  examQuestions.forEach((item, index) => {
    const selected = document.querySelector(`input[name="question-${index}"]:checked`);
    if (selected && parseInt(selected.value, 10) === item.answer) {
      score += 1;
    }
  });

  state.lastScore = score;
  const formattedScore = score.toFixed(1);
  const passed = score >= 7;

  resultBox.classList.remove("hidden");
  resultScore.textContent = `Calificación: ${formattedScore} / 10.0`;

  if (passed) {
    resultBadge.textContent = "APROBADO";
    resultBadge.className = "result-badge pass";
    resultMessage.textContent = `¡Felicitaciones, ${state.studentName}! Has demostrado dominio en los fundamentos teóricos de Blender aplicados al CAD.`;
    downloadPdfBtn.classList.remove("hidden");
  } else {
    resultBadge.textContent = "NO APROBADO (Mínimo 7.0)";
    resultBadge.className = "result-badge fail";
    resultMessage.textContent = `Obtuviste ${formattedScore}/10.0. Repasa los módulos teóricos y vuelve a intentarlo para obtener tu certificado.`;
    downloadPdfBtn.classList.add("hidden");
  }

  resultBox.scrollIntoView({ behavior: "smooth" });
});

retryExamBtn.addEventListener("click", () => {
  examForm.reset();
  resultBox.classList.add("hidden");
  downloadPdfBtn.classList.add("hidden");
});

// 7. Generación de Certificado Oficial en PDF con jsPDF
downloadPdfBtn.addEventListener("click", () => {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: "a4"
  });

  const width = doc.internal.pageSize.getWidth();
  const height = doc.internal.pageSize.getHeight();

  // Fondo limpio
  doc.setFillColor(248, 250, 252);
  doc.rect(0, 0, width, height, "F");

  // Marco exterior naranja Blender y azul CAD
  doc.setDrawColor(234, 118, 0);
  doc.setLineWidth(2.5);
  doc.rect(10, 10, width - 20, height - 20);

  doc.setDrawColor(43, 125, 233);
  doc.setLineWidth(0.8);
  doc.rect(14, 14, width - 28, height - 28);

  // Encabezado
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(43, 125, 233);
  doc.text("PLATAFORMA EDUCATIVA INTERACTIVA • BLENDER CAD ACADEMY", width / 2, 34, { align: "center" });

  doc.setFontSize(28);
  doc.setTextColor(20, 22, 26);
  doc.text("CERTIFICADO DE APROBACIÓN", width / 2, 52, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(13);
  doc.setTextColor(71, 85, 105);
  doc.text("Se otorga el presente reconocimiento académico a:", width / 2, 70, { align: "center" });

  // Nombre del Estudiante
  doc.setFont("helvetica", "bold");
  doc.setFontSize(24);
  doc.setTextColor(234, 118, 0);
  doc.text(state.studentName.toUpperCase(), width / 2, 88, { align: "center" });

  // Línea decorativa bajo el nombre
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.6);
  doc.line(60, 93, width - 60, 93);

  // Descripción del logro
  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.setTextColor(30, 41, 59);
  const desc =
    "Por haber completado satisfactoriamente los 3 niveles teóricos (Básico, Intermedio y Avanzado)\n" +
    "y aprobado la evaluación final sobre Fundamentos Teóricos de Blender aplicados al Diseño\n" +
    "Asistido por Computadora (CAD).";
  doc.text(desc, width / 2, 108, { align: "center" });

  // Cuadro de Calificación
  doc.setFillColor(234, 118, 0);
  doc.roundedRect(width / 2 - 42, 132, 84, 18, 3, 3, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(255, 255, 255);
  doc.text(`CALIFICACIÓN FINAL: ${state.lastScore.toFixed(1)} / 10.0`, width / 2, 143.5, { align: "center" });

  // Datos de validación y fecha
  const today = new Date().toLocaleDateString("es-EC", {
    year: "numeric",
    month: "long",
    day: "numeric"
  });
  const validationCode = "BLD-CAD-" + Math.random().toString(36).substring(2, 8).toUpperCase();

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(`Fecha de emisión: ${today}`, 25, 178);
  doc.text(`Código de verificación QA: ${validationCode}`, width - 25, 178, { align: "right" });

  // Guardar archivo
  const safeFileName = state.studentName.replace(/\s+/g, "_");
  doc.save(`Certificado_Blender_CAD_${safeFileName}.pdf`);
});