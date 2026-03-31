// ==========================================
// CONFIGURACIÓN Y VARIABLES
// TODO: Reemplaza esto con la URL de tu Google Apps Script cuando lo publiques
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyX14UdpfKXS9CD9AXmIoHExzU70IXDEPt8oUrPIOO-idHDiO0HCYOjnyIUIeX1ylOqbA/exec";

const employeeInput = document.getElementById('employee-select'); // El ID html sigue siendo el mismo aunque sea un input text
const pinInput = document.getElementById('pin-input');
const btnConfirm = document.getElementById('btn-confirm');
const radIn = document.getElementById('rad-in');
const radOut = document.getElementById('rad-out');
const toastEl = document.getElementById('toast');

let isProcessing = false;

// ==========================================
// UTILIDADES
// ==========================================

function generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

function getCurrentDate() {
    const d = new Date();
    return `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getFullYear()}`;
}

function getCurrentTime() {
    const d = new Date();
    return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
}

function showToast(message, type) {
    toastEl.textContent = message;
    toastEl.className = `toast ${type}`;

    setTimeout(() => {
        toastEl.className = 'toast hidden';
    }, 4000);
}

// ==========================================
// LÓGICA DE FICHADA (Tipeo manual libre y envío a GAS)
// ==========================================
function handleFichada() {
    if (isProcessing) return;

    const typedName = employeeInput.value.trim();
    const enteredPin = pinInput.value.trim();

    // Obtener qué radio button está seleccionado (ENTRADA o SALIDA)
    const actionType = radIn.checked ? radIn.value : radOut.value;

    if (!typedName) {
        showToast("Por favor escribe tu nombre", "error");
        return;
    }

    if (!enteredPin || enteredPin.length === 0) {
        showToast("Ingresa tu PIN", "error");
        return;
    }

    isProcessing = true;

    // Mostramos un toast temporal porque Apps Script puede tardar 1 o 2 segundos
    showToast("🕒 Guardando registro...", "success");

    // Construimos la fila a enviar
    const payload = {
        id_fichada: generateUUID(),
        nombre: typedName,
        fecha: getCurrentDate(),
        accion: actionType,
        hora: getCurrentTime(),
        pin_verif: enteredPin
    };

    console.log("✈️ Enviando a Google Sheets:", payload);

    // Mandamos los datos sin validación de control de PIN en frontend (se envia lo tipeado)
    fetch(APPS_SCRIPT_URL, {
        method: "POST",
        mode: "no-cors", // Obligatorio para peticiones directas JS -> Apps Script 
        headers: {
            "Content-Type": "text/plain"
        },
        body: JSON.stringify(payload)
    })
        .then(response => {
            // Con modo no-cors la respuesta no permite leer el json(). Asumimos éxito al completarse.
            showToast(`✅ ${actionType} guardada en Sheets para ${typedName}`, "success");

            // Reset 
            employeeInput.value = "";
            pinInput.value = "";
            radIn.checked = true; // Volver siempre a "ENTRADA" por defecto

            if (navigator.vibrate) navigator.vibrate(100);

            isProcessing = false;
        })
        .catch(err => {
            console.error("Error al enviar HTTP:", err);
            showToast("❌ Error al conectar a la base de datos", "error");
            isProcessing = false;
        });
}

// Escuchar click en confirmar
btnConfirm.addEventListener('click', handleFichada);
