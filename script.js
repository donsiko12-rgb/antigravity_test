const TOTAL_STAMPS = 6;
const SECRET_QR_CODE = "SELLO_VALIDO_V1"; // Must match merchant app

// Selectors
const stampsContainer = document.getElementById('stamps-container');
const scanBtn = document.getElementById('scan-btn');
const resetBtn = document.getElementById('reset-btn');
const statusMsg = document.getElementById('status-msg');
const scannerModal = document.getElementById('scanner-modal');
const closeScannerBtn = document.getElementById('close-scanner');

let html5QrcodeScanner = null;

// Init
document.addEventListener('DOMContentLoaded', () => {
    renderStamps();
    updateUI();
});

// Logic to get/set stamps in local storage
function getStampsCount() {
    return parseInt(localStorage.getItem('loyalty_stamps') || '0');
}

function addStamp() {
    let current = getStampsCount();
    if (current < TOTAL_STAMPS) {
        current++;
        localStorage.setItem('loyalty_stamps', current);
        renderStamps();
        updateUI();

        if (current === TOTAL_STAMPS) {
            Swal.fire({
                title: '¡Felicidades!',
                text: '¡Has completado tu tarjeta! Muestra esta pantalla para canjear tu premio.',
                icon: 'success',
                confirmButtonText: 'Genial',
                background: '#302b63',
                color: '#fff'
            });
        } else {
            Swal.fire({
                title: '¡Sello Añadido!',
                text: `Tienes ${current} de ${TOTAL_STAMPS} sellos.`,
                icon: 'success',
                timer: 2000,
                showConfirmButton: false,
                background: '#302b63',
                color: '#fff'
            });
        }
    }
}

function resetCard() {
    Swal.fire({
        title: '¿Reiniciar tarjeta?',
        text: "Esto borrará tus sellos actuales.",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#fc5c7d',
        cancelButtonColor: '#302b63',
        confirmButtonText: 'Sí, reiniciar',
        background: '#302b63',
        color: '#fff'
    }).then((result) => {
        if (result.isConfirmed) {
            localStorage.setItem('loyalty_stamps', '0');
            renderStamps();
            updateUI();
            Swal.fire({
                title: 'Reiniciada',
                text: 'Tu tarjeta está vacía de nuevo.',
                icon: 'success',
                timer: 1500,
                showConfirmButton: false,
                background: '#302b63',
                color: '#fff'
            });
        }
    });
}

function renderStamps() {
    stampsContainer.innerHTML = '';
    const current = getStampsCount();

    for (let i = 1; i <= TOTAL_STAMPS; i++) {
        const slot = document.createElement('div');
        slot.classList.add('stamp-slot');

        if (i <= current) {
            slot.classList.add('active');
            slot.innerHTML = '<i class="fas fa-certificate stamp-icon"></i>'; // Filled stamp icon
        } else {
            slot.innerHTML = '<i class="fas fa-coffee stamp-icon"></i>'; // Empty placeholder icon
        }

        stampsContainer.appendChild(slot);
    }
}

function updateUI() {
    const current = getStampsCount();
    statusMsg.innerText = `Tienes ${current} de ${TOTAL_STAMPS} sellos`;

    if (current >= TOTAL_STAMPS) {
        scanBtn.style.display = 'none';
        resetBtn.style.display = 'flex'; // Show reset button only when full (usually done by merchant after redeem)
        statusMsg.innerText = "¡Tarjeta Completa! Canjea tu premio.";
        statusMsg.style.color = "#f7b731";
        statusMsg.style.fontWeight = "bold";
    } else {
        scanBtn.style.display = 'flex';
        resetBtn.style.display = 'none';
    }
}

// Scanner Logic
scanBtn.addEventListener('click', () => {
    startScanner();
});

closeScannerBtn.addEventListener('click', () => {
    stopScanner();
});

resetBtn.addEventListener('click', () => {
    resetCard();
});

function startScanner() {
    scannerModal.classList.add('open');

    // Check if html5QrcodeScanner instance exists, if so clear it first just in case
    // Actually Html5Qrcode class is better for custom UI handling than Html5QrcodeScanner

    const html5QrCode = new Html5Qrcode("reader");
    html5QrcodeScanner = html5QrCode;

    const config = { fps: 10, qrbox: { width: 250, height: 250 } };

    // Prefer back camera
    html5QrCode.start({ facingMode: "environment" }, config, onScanSuccess, onScanFailure)
        .catch(err => {
            console.error("Error starting scanner", err);
            alert("Error al iniciar la cámara. Asegúrate de dar permisos.");
            stopScanner();
        });
}

function stopScanner() {
    if (html5QrcodeScanner) {
        html5QrcodeScanner.stop().then(() => {
            html5QrcodeScanner.clear();
            scannerModal.classList.remove('open');
            html5QrcodeScanner = null;
        }).catch(err => {
            console.error("Failed to stop scanner", err);
        });
    } else {
        scannerModal.classList.remove('open');
    }
}

function onScanSuccess(decodedText, decodedResult) {
    console.log(`Code matched = ${decodedText}`, decodedResult);

    if (decodedText === SECRET_QR_CODE) {
        stopScanner();
        // Add stamp
        addStamp();
    } else {
        // Optional: Feedback for wrong code
        // alert("Código inválido"); 
        // We don't stop scanner here, let them try again
        Swal.fire({
            toast: true,
            position: 'top-end',
            icon: 'error',
            title: 'Código QR no válido para esta promoción',
            showConfirmButton: false,
            timer: 3000
        });
    }
}

function onScanFailure(error) {
    // console.warn(`Code scan error = ${error}`);
}
