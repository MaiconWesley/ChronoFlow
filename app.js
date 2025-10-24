// ===========================================
// DADOS DO CRONOGRAMA ANEXADO (PROTOCOLOS E ATIVIDADES)
// ===========================================
const PROTOCOLS = {
    'none': {
        name: 'Nenhum Selecionado',
        duration: 0,
        window: '--',
        exerciseAdvice: 'Selecione um protocolo para receber recomendações de exercícios e rotinas diárias.',
        walkRecommendation: '---',
        activities: [],
    },
    '12h': {
        name: '12 Horas',
        duration: 12 * 3600, 
        window: '20:00 (última) às 08:00 (quebra)',
        exerciseAdvice: 'Ideal para iniciantes. A caminhada deve ser feita *após* a refeição (17:00) para otimizar a digestão e gasto calórico pós-prandial.',
        walkRecommendation: '20-30 minutos às 17:00',
        activities: [
            { id: 1, time: '08:00', description: 'Quebra do Jejum (Café/Ovos)', type: 'meal' },
            { id: 2, time: '12:00', description: 'Almoço (Proteína/Salada/Arroz)', type: 'meal' },
            { id: 3, time: '16:00', description: 'Lanche (Castanhas/Iogurte)', type: 'meal' },
            { id: 4, time: '17:00', description: 'Caminhada (20-30 min)', type: 'exercise' },
            { id: 5, time: '20:00', description: 'Jantar (Salada/Proteína Leve)', type: 'meal' },
        ],
    },
    '16h': {
        name: '16 Horas',
        duration: 16 * 3600,
        window: '12:00 às 20:00',
        exerciseAdvice: 'A caminhada deve ser feita em jejum (10:30) para maximizar a queima de gordura. Foco em exercícios de baixo a moderado impacto durante o jejum.',
        walkRecommendation: '20-30 minutos às 10:30 (em jejum)',
        activities: [
            { id: 6, time: '10:30', description: 'Caminhada (20-30 min) EM JEJUM', type: 'exercise' },
            { id: 7, time: '12:00', description: 'Quebra do Jejum (Omelete/Verduras)', type: 'meal' },
            { id: 8, time: '16:00', description: 'Lanche (Fruta/Café)', type: 'meal' },
            { id: 9, time: '19:30', description: 'Jantar (Carne/Salada/Legumes)', type: 'meal' },
        ],
    },
    '20h': {
        name: '20 Horas',
        duration: 20 * 3600,
        window: '16:00 às 20:00',
        exerciseAdvice: 'Devido ao jejum mais longo, priorize a caminhada (13:30) para manter a energia. Treinos de força podem ser feitos logo após a quebra (16:00).',
        walkRecommendation: '15-25 minutos às 13:30',
        activities: [
            { id: 10, time: '13:30', description: 'Caminhada (15-25 min)', type: 'exercise' },
            { id: 11, time: '16:00', description: 'Quebra do Jejum (Frango/Salada + Magnésio)', type: 'meal' },
            { id: 12, time: '19:30', description: 'Jantar (Sopa Leve/Omelete)', type: 'meal' },
        ],
    },
    '24h': {
        name: '24 Horas (OMAD)',
        duration: 24 * 3600,
        window: 'Refeição Única às 18:00',
        exerciseAdvice: 'A caminhada longa (30-60 min) deve ser feita antes da Refeição Única (16:30) para aumentar o gasto calórico basal.',
        walkRecommendation: '30-60 minutos às 16:30',
        activities: [
            { id: 13, time: '16:30', description: 'Caminhada (30-60 min)', type: 'exercise' },
            { id: 14, time: '18:00', description: 'Refeição Única do Dia (OMAD)', type: 'meal' },
        ],
    },
    '36h': {
        name: '36 Horas',
        duration: 36 * 3600,
        window: 'Início 20:00, Fim 08:00 (dois dias depois)',
        exerciseAdvice: 'Apenas caminhada leve de 20 minutos pela manhã no dia do jejum. Evitar exercícios extenuantes devido ao estado metabólico.',
        walkRecommendation: '20 minutos leves pela manhã',
        activities: [
            { id: 15, time: '08:00', description: 'Caminhada Leve (20 min) EM JEJUM', type: 'exercise' },
            { id: 16, time: '12:00', description: 'Hidratação constante', type: 'hydration' },
        ],
    },
    '48h': {
        name: '48 Horas',
        duration: 48 * 3600,
        window: 'Avançado (Consulte Profissional)',
        exerciseAdvice: 'EXERCÍCIO NÃO RECOMENDADO. Mantenha-se hidratado e com eletrólitos. Consulte um profissional antes de tentar este protocolo.',
        walkRecommendation: 'NÃO RECOMENDADO',
        activities: [
            { id: 17, time: '08:00', description: 'Monitorar Eletrólitos/Hidratação', type: 'hydration' },
            { id: 18, time: '18:00', description: 'Monitorar Bem-estar Geral', type: 'check' },
        ],
    }
};

// ===========================================
// VARIÁVEIS DE ESTADO E PERSISTÊNCIA (localStorage)
// ===========================================
let isFasting = false;
let startTime = null;
let timerInterval = null;

// Obter estado inicial do localStorage
let currentProtocolKey = localStorage.getItem('activeProtocol') || 'none';
let currentProtocol = PROTOCOLS[currentProtocolKey];

let activitiesStatus = JSON.parse(localStorage.getItem('activitiesStatus')) || {};
let waterIntake = parseInt(localStorage.getItem('waterIntake')) || 0;
let foodLog = JSON.parse(localStorage.getItem('foodLog')) || [];
let weightLog = JSON.parse(localStorage.getItem('weightLog')) || [];

// ===========================================
// ELEMENTOS DOM
// ===========================================
const timeDisplay = document.getElementById('time-display');
const statusText = document.getElementById('status-text');
const mainActionBtn = document.getElementById('main-action-btn');
const progressCircle = document.getElementById('progress-circle');
const toastContainer = document.getElementById('toast-container'); 

// Modal de Confirmação (NOVO)
const modalOverlay = document.getElementById('modal-overlay');
const modalMessage = document.getElementById('modal-message');
const modalConfirmBtn = document.getElementById('modal-confirm-btn');
const modalCancelBtn = document.getElementById('modal-cancel-btn');


// Chrono
const chronoProtocolDisplay = document.getElementById('current-protocol-display-chrono');
const fastingWindowDisplay = document.getElementById('fasting-window-display');
const activityListUL = document.getElementById('activity-list');

// Alimentação
const quebraSugestaoText = document.getElementById('quebra-sugestao-text');
const waterIntakeDisplay = document.getElementById('water-intake');
const addWaterBtn = document.getElementById('add-water-btn');
const resetWaterBtn = document.getElementById('reset-water-btn');
const saveFoodBtn = document.getElementById('save-food-btn');
const foodInput = document.getElementById('food-input');
const foodLogList = document.getElementById('food-log-list');

// Exercícios
const exerciseAdviceText = document.getElementById('exercise-advice-text');
const protocolWalkDisplay = document.getElementById('protocol-walk-display');
const markWalkDoneBtn = document.querySelector('#exercicios-screen .futuristic-btn');

// Progresso
const weightLogInput = document.getElementById('weight-log-input');
const logWeightBtn = document.getElementById('log-weight-btn');
const weightLogList = document.getElementById('weight-log-list');

// Perfil
const protocolSelect = document.getElementById('protocol-select');
const saveProtocolBtn = document.getElementById('save-protocol-btn');
const activeProtocolDisplay = document.getElementById('active-protocol-display');
const resetAppBtn = document.getElementById('reset-app-btn');


// ===========================================
// FUNÇÕES DE UTILIDADE E FORMATAÇÃO
// ===========================================

/**
 * Exibe uma mensagem de notificação Toast.
 * @param {string} message - A mensagem a ser exibida.
 * @param {string} type - Tipo de mensagem ('success' ou 'error').
 */
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.classList.add('toast');
    if (type === 'error') {
        toast.classList.add('error');
    }
    toast.textContent = message;

    toastContainer.appendChild(toast);

    // Remove o toast após o tempo total da animação (7000ms = 7 segundos)
    setTimeout(() => {
        toast.remove();
    }, 7000); 
}

/**
 * Exibe um popup de confirmação no meio da tela.
 * @param {string} message - A mensagem de confirmação.
 * @param {function} onConfirm - Callback a ser executado se o usuário confirmar.
 * @param {function} [onCancel=()=>{}] - Callback a ser executado se o usuário cancelar.
 */
function showConfirmModal(message, onConfirm, onCancel = () => {}) {
    modalMessage.textContent = message;
    
    // Configura o botão de confirmar
    modalConfirmBtn.onclick = () => {
        modalOverlay.classList.add('hidden');
        onConfirm();
        modalConfirmBtn.onclick = null; 
        modalCancelBtn.onclick = null;
    };
    
    // Configura o botão de cancelar
    modalCancelBtn.onclick = () => {
        modalOverlay.classList.add('hidden');
        onCancel();
        modalConfirmBtn.onclick = null;
        modalCancelBtn.onclick = null;
    };

    modalOverlay.classList.remove('hidden');
}

function formatTime(totalSeconds) {
    const timeToDisplay = Math.max(0, totalSeconds);
    const hours = Math.floor(timeToDisplay / 3600);
    const minutes = Math.floor((timeToDisplay % 3600) / 60);
    const seconds = Math.floor(timeToDisplay % 60);

    const hh = String(hours).padStart(2, '0');
    const mm = String(minutes).padStart(2, '0');
    const ss = String(seconds).padStart(2, '0');

    return `${hh}:${mm}:${ss}`;
}

function getFaseMetabolica(elapsedSeconds) {
    if (elapsedSeconds < 4 * 3600) return "Absorção de Glicose";
    if (elapsedSeconds < 12 * 3600) return "Queima de Glicose/Estocagem";
    if (elapsedSeconds < 18 * 3600) return "Cetose Leve / Reparo Celular (Autofagia)";
    if (elapsedSeconds < 24 * 3600) return "Queima de Gordura Ativa (Cetose)";
    if (elapsedSeconds < 48 * 3600) return "Autofagia Acelerada / HGH Alto";
    return "Jejum Prolongado (Atenção)";
}

function getCurrentDateString() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

// ===========================================
// RENDERIZAÇÃO E ATUALIZAÇÃO DA UI
// ===========================================

function updateAllScreens(protocol) {
    // 1. CHRONO SCREEN
    chronoProtocolDisplay.textContent = protocol.name;
    fastingWindowDisplay.textContent = protocol.window;
    
    // Atualiza o estado do botão principal
    if (protocol.duration === 0) {
        mainActionBtn.disabled = true;
        mainActionBtn.textContent = "Aguardando Definição";
        timeDisplay.textContent = "00:00:00";
        statusText.textContent = "Defina seu Protocolo no Perfil";
    } else if (!isFasting) {
        mainActionBtn.disabled = false;
        mainActionBtn.textContent = "Iniciar Jejum";
        timeDisplay.textContent = formatTime(protocol.duration);
        statusText.textContent = "Pronto para Iniciar";
        progressCircle.setAttribute('stroke-dasharray', `0, 100`);
    }

    // 2. ALIMENTAÇÃO SCREEN
    quebraSugestaoText.textContent = protocol.activities.find(a => a.type === 'meal') 
        ? protocol.activities.filter(a => a.type === 'meal')[0].description 
        : 'Siga a janela de alimentação do seu plano.';
    renderFoodLog();
    waterIntakeDisplay.textContent = waterIntake;

    // 3. EXERCÍCIOS SCREEN
    exerciseAdviceText.textContent = protocol.exerciseAdvice;
    protocolWalkDisplay.textContent = `Caminhada Recomendada: ${protocol.walkRecommendation}`;

    // 4. PROGRESSO SCREEN
    renderWeightLog();

    // 5. PERFIL SCREEN
    protocolSelect.value = currentProtocolKey;
    activeProtocolDisplay.textContent = protocol.name;

    // 6. ATIVIDADES DO DIA (CHRONO)
    renderActivityList();
}

// ===========================================
// LÓGICA DE ATIVIDADES (CHRONO)
// ===========================================

function renderActivityList() {
    activityListUL.innerHTML = '';
    const activities = currentProtocol.activities;
    
    if (activities.length === 0) {
        activityListUL.innerHTML = '<li class="activity-item placeholder">Nenhuma atividade programada.</li>';
        return;
    }

    // Filtra apenas as atividades não concluídas
    const pendingActivities = activities.filter(activity => !activitiesStatus[activity.id]);

    if (pendingActivities.length === 0) {
        activityListUL.innerHTML = '<li class="activity-item placeholder">Dia completo! Todas as atividades concluídas.</li>';
        return;
    }
    
    // Renderiza a lista (somente pendentes)
    pendingActivities.forEach(activity => {
        const li = document.createElement('li');
        li.classList.add('activity-item');
        li.dataset.activityId = activity.id;
        
        li.innerHTML = `
            <span class="time">${activity.time}</span>
            <span class="description">${activity.description}</span>
            <button class="mark-btn" data-id="${activity.id}">Concluir</button>
        `;
        activityListUL.appendChild(li);
    });
}

function markActivityDone(id) {
    id = parseInt(id);
    const activity = currentProtocol.activities.find(a => a.id === id);
    if (!activity) return;

    // Marca como concluída com o horário atual
    const completionTime = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    activitiesStatus[id] = completionTime;
    localStorage.setItem('activitiesStatus', JSON.stringify(activitiesStatus));
    
    renderActivityList();
    showToast(`Atividade "${activity.description}" concluída às ${completionTime}.`);
}


// ===========================================
// LÓGICA DO CRONÔMETRO
// ===========================================

function updateTimerUI() {
    if (!isFasting) return;

    const elapsedSeconds = Math.floor((Date.now() - startTime) / 1000);
    const remainingSeconds = currentProtocol.duration - elapsedSeconds;
    
    // Jejum Completo
    if (remainingSeconds <= 0) {
        stopFasting();
        timeDisplay.textContent = "00:00:00";
        statusText.textContent = "JEJUM COMPLETO! Hora de Quebrar.";
        mainActionBtn.textContent = "Quebrar Jejum";
        mainActionBtn.classList.add('finished');
        progressCircle.setAttribute('stroke-dasharray', `100, 0`);
        showToast("Seu jejum foi concluído! Hora de quebrar com sabedoria.", 'success');
    } else {
        // Jejum em Andamento
        timeDisplay.textContent = formatTime(remainingSeconds);
        statusText.textContent = getFaseMetabolica(elapsedSeconds);
        
        // Atualiza o círculo de progresso
        const percentage = (elapsedSeconds / currentProtocol.duration) * 100;
        progressCircle.setAttribute('stroke-dasharray', `${percentage}, 100`);
    }
}

function startFasting() {
    if (currentProtocol.duration === 0) {
        showToast("Defina um protocolo de jejum na tela 'Perfil'.", 'error');
        return;
    }
    
    isFasting = true;
    startTime = Date.now();
    mainActionBtn.textContent = "Parar Jejum";
    mainActionBtn.classList.remove('finished');
    
    timerInterval = setInterval(updateTimerUI, 1000);
    
    // Salva o estado no localStorage
    localStorage.setItem('fastingState', JSON.stringify({ 
        isFasting: true, 
        startTime: startTime,
        protocolKey: currentProtocolKey 
    }));
    updateAllScreens(currentProtocol);
    showToast(`Jejum de ${currentProtocol.name} iniciado!`);
}

function stopFasting() {
    isFasting = false;
    clearInterval(timerInterval);
    mainActionBtn.textContent = "Iniciar Jejum";
    mainActionBtn.classList.remove('finished');
    
    // Limpa o estado
    localStorage.removeItem('fastingState');
    
    // Reinicia o status das atividades do dia
    activitiesStatus = {};
    localStorage.removeItem('activitiesStatus');
    
    updateAllScreens(currentProtocol);
    showToast("Jejum interrompido. Dados salvos.");
}


// ===========================================
// LÓGICA DE ALIMENTAÇÃO
// ===========================================

function renderFoodLog() {
    foodLogList.innerHTML = '';
    
    if (foodLog.length === 0) {
        foodLogList.innerHTML = '<li class="log-item placeholder">Nenhuma refeição registrada hoje.</li>';
        return;
    }
    
    foodLog.slice().reverse().forEach(log => {
        const li = document.createElement('li');
        li.classList.add('log-item');
        li.innerHTML = `<span>${log.time}</span>: ${log.entry}`;
        foodLogList.appendChild(li);
    });
}

function saveFoodLog() {
    const entry = foodInput.value.trim();
    if (entry.length < 5) {
        showToast("O registro de refeição está muito curto.", 'error');
        return;
    }
    
    const time = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    
    foodLog.push({ date: getCurrentDateString(), time, entry });
    localStorage.setItem('foodLog', JSON.stringify(foodLog));
    
    foodInput.value = '';
    renderFoodLog();
    showToast("Refeição registrada!");
}

function updateWaterIntake(amount) {
    waterIntake += amount;
    localStorage.setItem('waterIntake', waterIntake);
    waterIntakeDisplay.textContent = waterIntake;
    showToast(`+${amount}ml de água adicionados! Total: ${waterIntake}ml.`);
}

function resetWaterIntake() {
    showConfirmModal("Tem certeza que deseja resetar o consumo de água de hoje?", 
        () => {
            waterIntake = 0;
            localStorage.removeItem('waterIntake');
            waterIntakeDisplay.textContent = waterIntake;
            showToast("Consumo de água resetado para 0ml.");
        },
        () => {
            showToast("Ação de reset de água cancelada.", 'error');
        }
    );
}

// ===========================================
// LÓGICA DE PROGRESSO
// ===========================================

function renderWeightLog() {
    weightLogList.innerHTML = '';
    
    if (weightLog.length === 0) {
        weightLogList.innerHTML = '<li class="log-item placeholder">Nenhum registro de peso encontrado.</li>';
        return;
    }
    
    // Exibe os 5 logs mais recentes
    weightLog.slice().reverse().slice(0, 5).forEach(log => {
        const li = document.createElement('li');
        li.classList.add('log-item');
        li.innerHTML = `<span>${log.date}</span>: ${log.weight} kg`;
        weightLogList.appendChild(li);
    });
}

function saveWeightLog() {
    const weight = parseFloat(weightLogInput.value);
    
    if (isNaN(weight) || weight <= 0) {
        showToast("Por favor, insira um peso válido.", 'error');
        return;
    }
    
    const date = getCurrentDateString();
    
    // Adiciona o novo registro (evita duplicar na mesma data, atualiza o mais recente)
    const existingIndex = weightLog.findIndex(log => log.date === date);
    if (existingIndex !== -1) {
        weightLog[existingIndex] = { date, weight };
    } else {
        weightLog.push({ date, weight });
    }
    
    localStorage.setItem('weightLog', JSON.stringify(weightLog));
    
    weightLogInput.value = '';
    renderWeightLog();
    showToast(`Peso de ${weight}kg registrado em ${date}.`);
}


// ===========================================
// INICIALIZAÇÃO E EVENT LISTENERS
// ===========================================

document.addEventListener('DOMContentLoaded', () => {
    
    // Inicializa a tela com o protocolo salvo
    updateAllScreens(currentProtocol);
    
    // --- Lógica de Retomada de Jejum (PWA) ---
    const savedState = localStorage.getItem('fastingState');
    if (savedState) {
        const state = JSON.parse(savedState);
        if (state.isFasting && state.startTime && state.protocolKey === currentProtocolKey) {
            startTime = state.startTime;
            isFasting = true;
            mainActionBtn.textContent = "Parar Jejum";
            timerInterval = setInterval(updateTimerUI, 1000);
        }
    }
    updateTimerUI(); // Renderiza o tempo restante imediatamente

    // --- Lógica de Navegação ---
    const navItems = document.querySelectorAll('.nav-item');
    const allScreens = document.querySelectorAll('.app-screen');

    function navigateTo(targetId) {
        allScreens.forEach(screen => screen.classList.remove('active'));
        document.getElementById(targetId).classList.add('active');
        navItems.forEach(item => item.classList.remove('active'));
        document.querySelector(`.nav-item[data-target="${targetId}"]`).classList.add('active');
        
        // Atualiza logs ao entrar nas telas
        if (targetId === 'alimentacao-screen') renderFoodLog();
        if (targetId === 'progresso-screen') renderWeightLog();
    }

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            navigateTo(item.getAttribute('data-target'));
        });
    });
    
    // --- Chrono Screen Event ---
    mainActionBtn.addEventListener('click', () => {
        if (isFasting) {
            stopFasting();
        } else {
            startFasting();
        }
    });

    // --- Activity Timeline Event (Delegate for Concluir buttons) ---
    activityListUL.addEventListener('click', (e) => {
        if (e.target.classList.contains('mark-btn')) {
            markActivityDone(e.target.dataset.id);
        }
    });
    
    // --- Perfil Screen Events ---
    saveProtocolBtn.addEventListener('click', () => {
        const newProtocolKey = protocolSelect.value;
        
        if (newProtocolKey === 'none') {
            showToast("Selecione um protocolo válido para salvar.", 'error');
            return;
        }
        
        if (isFasting && newProtocolKey !== currentProtocolKey) {
            showConfirmModal("Um jejum está ativo. Mudar o protocolo irá encerrá-lo. Continuar?", 
                // On Confirm
                () => {
                    stopFasting();
                    
                    currentProtocolKey = newProtocolKey;
                    currentProtocol = PROTOCOLS[currentProtocolKey];
                    localStorage.setItem('activeProtocol', currentProtocolKey);
                    
                    updateAllScreens(currentProtocol);
                    showToast(`Protocolo '${currentProtocol.name}' salvo com sucesso!`);
                }, 
                // On Cancel
                () => {
                    protocolSelect.value = currentProtocolKey; // Volta para a opção anterior
                    showToast("Mudança de protocolo cancelada.", 'error');
                }
            );
            return;
        }
        
        // Código para salvar protocolo se não estiver em jejum ou se for o mesmo protocolo
        currentProtocolKey = newProtocolKey;
        currentProtocol = PROTOCOLS[currentProtocolKey];
        localStorage.setItem('activeProtocol', currentProtocolKey);
        
        updateAllScreens(currentProtocol);
        showToast(`Protocolo '${currentProtocol.name}' salvo com sucesso!`);
    });

    // Resetar todos os dados (USANDO MODAL CUSTOMIZADO)
    resetAppBtn.addEventListener('click', () => {
        showConfirmModal("ATENÇÃO: Isso apagará TODOS os seus dados salvos (Jejum, Peso, Logs). Tem certeza?", 
            () => {
                localStorage.clear();
                location.reload(); 
            }, 
            () => {
                showToast("Ação de reset cancelada.", 'error');
            }
        );
    });
    
    // --- Alimentação Screen Events ---
    addWaterBtn.addEventListener('click', () => updateWaterIntake(250));
    resetWaterBtn.addEventListener('click', resetWaterIntake); // CHAMADA AGORA USA MODAL
    saveFoodBtn.addEventListener('click', saveFoodLog);

    // --- Progresso Screen Events ---
    logWeightBtn.addEventListener('click', saveWeightLog);
    
    // --- Exercícios Screen Events ---
    markWalkDoneBtn.addEventListener('click', () => {
        showToast("Atividade marcada como concluída! Ótimo trabalho.");
    });
});