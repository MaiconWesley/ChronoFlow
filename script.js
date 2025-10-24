// Navegação simples sem animações

function openPlan(hours) {
  localStorage.setItem("selectedPlan", hours);
  window.location.href = `plan.html`;
}

function goTo(page) {
  window.location.href = page;
}

// Perfil
function saveProfile() {
  const peso = document.getElementById("peso").value;
  const altura = document.getElementById("altura").value;
  const idade = document.getElementById("idade").value;
  localStorage.setItem("perfil", JSON.stringify({ peso, altura, idade }));
  alert("Perfil salvo!");
}

function loadProfile() {
  const perfil = JSON.parse(localStorage.getItem("perfil"));
  if (perfil) {
    document.getElementById("peso").value = perfil.peso || "";
    document.getElementById("altura").value = perfil.altura || "";
    document.getElementById("idade").value = perfil.idade || "";
  }
}

// Progresso
function addProgress() {
  const progresso = document.getElementById("progresso").value;
  if (!progresso) return;
  let lista = JSON.parse(localStorage.getItem("progressList") || "[]");
  lista.push({ data: new Date().toLocaleString(), texto: progresso });
  localStorage.setItem("progressList", JSON.stringify(lista));
  document.getElementById("progresso").value = "";
  loadProgress();
}

function loadProgress() {
  const lista = JSON.parse(localStorage.getItem("progressList") || "[]");
  const box = document.getElementById("progressList");
  if (!box) return;
  box.innerHTML = lista.map(item => `<p><strong>${item.data}</strong><br>${item.texto}</p>`).join("");
}

// Chamar ao carregar página perfil
if (window.location.pathname.includes("perfil.html")) {
  loadProfile();
  loadProgress();
}
