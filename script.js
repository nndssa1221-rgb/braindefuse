const quizData = [
    { q: "Potong kabel yang warnanya mirip dengan warna planet Mars!", ans: "Merah" },
    { q: "Potong kabel yang berisi rumus kimia dari Air!", ans: "H2O" },
    { q: "Potong kabel yang menunjukkan tahun Indonesia Merdeka!", ans: "1945" },
    { q: "Potong kabel yang membawa nama planet terbesar di Tata Surya!", ans: "Yupiter" },
    { q: "Potong kabel yang berisi lambang gas Oksigen!", ans: "O2" },
    { q: "Potong kabel yang bertuliskan pusat dari Tata Surya kita!", ans: "Matahari" },
    { q: "Potong kabel yang merupakan rumus kimia Garam Dapur!", ans: "NaCl" },
    { q: "Potong kabel yang merupakan planet terdekat dari Matahari!", ans: "Merkurius" },
    { q: "Potong kabel yang berisi gas pembakar utama di Matahari!", ans: "Hidrogen" },
    { q: "Potong kabel bertuliskan benua terbesar di dunia!", ans: "Asia" }
];

const wireColors = [
    { name: "Merah", color: "#ff3333" },
    { name: "Biru", color: "#3385ff" },
    { name: "Hijau", color: "#00cc44" },
    { name: "Kuning", color: "#ffcc00" }
];

let availableQuestions = [];
let currentQuestion = {};
let score = 0;
let timeLeft = 15;
let timerInterval = null;
let bgmInterval = null; 
let gameActive = false;

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

// Fungsi Efek Suara Ringkas & Musik Pengiring (BGM)
function playSound(type) {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (type === 'tick') {
        osc.type = 'sine'; osc.frequency.setValueAtTime(600, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.05, audioCtx.currentTime); gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.05);
        osc.start(); osc.stop(audioCtx.currentTime + 0.05);
    } else if (type === 'correct') {
        osc.type = 'triangle'; osc.frequency.setValueAtTime(587.33, audioCtx.currentTime);
        osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.1, audioCtx.currentTime); gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.25);
        osc.start(); osc.stop(audioCtx.currentTime + 0.25);
    } else if (type === 'boom') {
        osc.type = 'sawtooth'; osc.frequency.setValueAtTime(100, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(10, audioCtx.currentTime + 0.8);
        gain.gain.setValueAtTime(0.3, audioCtx.currentTime); gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.8);
        osc.start(); osc.stop(audioCtx.currentTime + 0.8);
    }
}

// Sistem Musik Latar Belakang (Looping Nada Tekno Cyberpunk)
function startBGM() {
    if (bgmInterval) clearInterval(bgmInterval);
    
    let noteIndex = 0;
    const melody = [110, 130, 146, 130, 165, 146, 110, 165]; // Pola nada bass misterius

    bgmInterval = setInterval(() => {
        if (!gameActive) return;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(melody[noteIndex % melody.length], audioCtx.currentTime);
        gain.gain.setValueAtTime(0.03, audioCtx.currentTime); // Volume pelan agar tidak mengganggu fokus
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);

        osc.start();
        osc.stop(audioCtx.currentTime + 0.4);
        noteIndex++;
    }, 400); // Ketukan musik setiap 0.4 detik
}

function stopBGM() {
    clearInterval(bgmInterval);
}

function startGame() {
    document.getElementById('menuPage').classList.add('hidden');
    document.getElementById('gamePage').classList.remove('hidden');
    document.getElementById('btnReset').classList.add('hidden');
    document.getElementById('bombBox').classList.remove('explode');
    
    score = 0;
    document.getElementById('scoreText').innerText = score;
    gameActive = true;
    availableQuestions = [...quizData];
    
    startBGM(); // Musik mulai berputar saat game diklik mulai
    nextRound();
}

function nextRound() {
    if (!gameActive) return;

    if (availableQuestions.length === 0 || score === 10) {
        winGame();
        return;
    }
    
    timeLeft = 15;
    document.getElementById('timerText').innerText = timeLeft;
    clearInterval(timerInterval);
    startTimer();

    const randomIndex = Math.floor(Math.random() * availableQuestions.length);
    currentQuestion = availableQuestions[randomIndex];
    availableQuestions.splice(randomIndex, 1);

    document.getElementById('questionText').innerText = currentQuestion.q;
    generateWires();
}

function startTimer() {
    timerInterval = setInterval(() => {
        timeLeft--;
        document.getElementById('timerText').innerText = timeLeft;
        
        if (timeLeft > 0 && timeLeft <= 5) {
            playSound('tick');
        }
        
        if (timeLeft <= 0) {
            gameOver("WAKTU HABIS! BOM MELEDAK! 💥");
        }
    }, 1000);
}

function generateWires() {
    const container = document.getElementById('wiresContainer');
    container.innerHTML = '';

    let shuffledColors = [...wireColors].sort(() => Math.random() - 0.5);
    let wrongAnswers = ["Bumi", "Komet", "1908", "Saturnus", "CO2", "Bulan", "Eropa", "Helium", "Oksigen", "Air"];
    let filteredWrong = wrongAnswers.filter(w => w !== currentQuestion.ans);
    let randomWrongAnswers = filteredWrong.sort(() => Math.random() - 0.5);

    shuffledColors.forEach((colorObj, index) => {
        const wireRow = document.createElement('div');
        wireRow.className = "wire-row";
        
        let wireTextValue = "";
        if (colorObj.name === currentQuestion.ans) {
            wireTextValue = currentQuestion.ans;
        } else if (index === 0) {
            wireTextValue = currentQuestion.ans;
        } else {
            wireTextValue = randomWrongAnswers[index % randomWrongAnswers.length];
        }

        let isCorrect = (wireTextValue === currentQuestion.ans);

        wireRow.innerHTML = `
            <div class="wire-text">${wireTextValue}</div>
            <div class="wire-line" style="background: ${colorObj.color};"></div>
        `;

        wireRow.addEventListener('click', () => cutWire(isCorrect));
        container.appendChild(wireRow);
    });
}

function cutWire(isCorrect) {
    if (!gameActive) return;

    if (isCorrect) {
        score++;
        document.getElementById('scoreText').innerText = score;
        playSound('correct');
        
        document.getElementById('bombBox').style.borderColor = "#00ff66";
        setTimeout(() => document.getElementById('bombBox').style.borderColor = "#333", 300);
        
        nextRound();
    } else {
        gameOver("SALAH POTONG KABEL! BOM MELEDAK! 💥");
    }
}

function gameOver(message) {
    gameActive = false;
    clearInterval(timerInterval);
    stopBGM(); // Matikan musik saat kalah
    playSound('boom');
    
    document.getElementById('bombBox').classList.add('explode');
    document.getElementById('questionText').innerText = message;
    document.getElementById('btnReset').classList.remove('hidden');
}

function winGame() {
    gameActive = false;
    clearInterval(timerInterval);
    stopBGM(); // Matikan musik saat menang
    
    // Kata "Nanda Salsabila" di baris ini SUDAH DIHAPUS sesuai request
    document.getElementById('questionText').innerText = "MISSION COMPLETED! 🎉 Selamat, kamu berhasil mengamankan semua kode dengan sempurna!";
    document.getElementById('btnReset').classList.remove('hidden');
}

function resetGame() {
    document.getElementById('gamePage').classList.add('hidden');
    document.getElementById('menuPage').classList.remove('hidden');
}
