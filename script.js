let startKcal = 2725;
let startCarbs = 341;
let startProtein = 136;
let startFat = 76;

// 대학생 라이프 밸런스 운동 데이터베이스 (등산, 강아지 산책 완벽 포함)
const exerciseDB = {
    stairs:     { carbs: 20, protein: 2, fat: 4  },
    walk:       { carbs: 22, protein: 2, fat: 6  },
    standing:   { carbs: 12, protein: 1, fat: 4  },
    cafe:       { carbs: 45, protein: 4, fat: 12 },
    clean:      { carbs: 30, protein: 3, fat: 8  },
    fidgeting:  { carbs: 25, protein: 3, fat: 2  },
    stretching: { carbs: 8,  protein: 0, fat: 2  },
    hiking:     { carbs: 95, protein: 12, fat: 18 }, 
    dogWalk:    { carbs: 35, protein: 3,  fat: 8  }, 
    weights:    { carbs: 80, protein: 15, fat: 10 }, 
    running:    { carbs: 55, protein: 5,  fat: 15 }, 
    soccer:     { carbs: 85, protein: 10, fat: 20 }, 
    cycle:      { carbs: 45, protein: 4,  fat: 12 }, 
    jumprope:   { carbs: 40, protein: 3,  fat: 8  }, 
    pushup:     { carbs: 30, protein: 6,  fat: 4  },
    squat:      { carbs: 25, protein: 4,  fat: 3  }
};

window.onload = function() {
    displayCurrentDate(); 
    loadSavedData();      
    updateTotal();
};

function displayCurrentDate() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const date = now.getDate();
    const weekDays = ['일', '월', '화', '수', '목', '금', '토'];
    const day = weekDays[now.getDay()];
    document.getElementById('today-date').innerText = `${year}년 ${month}월 ${date}일 (${day}) 오늘의 퀘스트 🚀`;
}

function setupPersonalBMR() {
    const gender = document.getElementById('profile-gender').value;
    const height = parseFloat(document.getElementById('profile-height').value) || 180;
    const weight = parseFloat(document.getElementById('profile-weight').value) || 70;
    const age = parseFloat(document.getElementById('profile-age').value) || 20;

    let bmr = (gender === 'male')
        ? 66.47 + (13.75 * weight) + (5 * height) - (6.76 * age)
        : 655.1 + (9.56 * weight) + (1.85 * height) - (4.68 * age);

    bmr = Math.round(bmr);
    startKcal = Math.round(bmr * 1.5); 
    startCarbs = Math.round((startKcal * 0.5) / 4);
    startProtein = Math.round((startKcal * 0.2) / 4);
    startFat = Math.round((startKcal * 0.3) / 9);

    document.getElementById('target-kcal-display').innerText = startKcal.toLocaleString() + " kcal";
    document.getElementById('bmr-hint').innerText = `(기초대사량: ${bmr.toLocaleString()}kcal)`;

    resetAllInputs();
    saveProfileToStorage(gender, height, weight, age); 
    updateTotal();
}

function resetAllInputs() {
    document.getElementById('daily-carbs').value = 0;
    document.getElementById('daily-protein').value = 0;
    document.getElementById('daily-fat').value = 0;
    document.getElementById('workout-carbs').value = 0;
    document.getElementById('workout-protein').value = 0;
    document.getElementById('workout-fat').value = 0;
}

function burnNutrients(type, exerciseKey) {
    const exeData = exerciseDB[exerciseKey];
    if (!exeData) return;

    const carbsInput = document.getElementById(`${type}-carbs`);
    const proteinInput = document.getElementById(`${type}-protein`);
    const fatInput = document.getElementById(`${type}-fat`);

    carbsInput.value = (parseInt(carbsInput.value) || 0) + exeData.carbs;
    proteinInput.value = (parseInt(proteinInput.value) || 0) + exeData.protein;
    fatInput.value = (parseInt(fatInput.value) || 0) + exeData.fat;

    updateTotal();
}

function updateTotal() {
    const getValue = (id) => parseFloat(document.getElementById(id).value) || 0;

    const burnedCarbs = getValue('daily-carbs') + getValue('workout-carbs');
    const burnedProtein = getValue('daily-protein') + getValue('workout-protein');
    const burnedFat = getValue('daily-fat') + getValue('workout-fat');

    const remainCarbs = Math.max(startCarbs - burnedCarbs, 0);
    const remainProtein = Math.max(startProtein - burnedProtein, 0);
    const remainFat = Math.max(startFat - burnedFat, 0);

    const remainKcal = (remainCarbs * 4) + (remainProtein * 4) + (remainFat * 9);

    document.getElementById('current-kcal').innerText = remainKcal.toLocaleString() + " kcal";
    document.getElementById('carbs-ratio').innerText = `${remainCarbs}g / ${startCarbs}g`;
    document.getElementById('protein-ratio').innerText = `${remainProtein}g / ${startProtein}g`;
    document.getElementById('fat-ratio').innerText = `${remainFat}g / ${startFat}g`;

    const carbsPct = (remainCarbs / startCarbs) * 100;
    const proteinPct = (remainProtein / startProtein) * 100;
    const fatPct = (remainFat / startFat) * 100;

    document.getElementById('carbs-bar').style.width = carbsPct + "%";
    document.getElementById('protein-bar').style.width = proteinPct + "%";
    document.getElementById('fat-bar').style.width = fatPct + "%";

    const dbCard = document.getElementById('db-card');
    const commentBox = document.getElementById('comment-box');
    const levelDisplay = document.getElementById('level-display');

    const totalBurnedKcal = startKcal - remainKcal;
    const burnProgressPercent = Math.min(Math.round((totalBurnedKcal / startKcal) * 100), 100);

    saveExerciseProgress(burnedCarbs, burnedProtein, burnedFat);

    if (remainKcal === 0) {
        dbCard.classList.add('burned-out');
        levelDisplay.innerText = "치명적인 갓생러 ⚔️ (100%)";
        commentBox.style.background = "#2ed573";
        commentBox.innerHTML = `🎉 완벽 연소 성공! 오늘의 권장 칼로리를 전부 다 소모했습니다. 완벽한 갓생 인증 완료!<br><button class="calc-btn" onclick="copyShareText('치명적인 갓생러 ⚔️')">내 기록 복사해서 공유하기 📋</button>`;
    } else {
        dbCard.classList.remove('burned-out');

        if (burnProgressPercent >= 80) {
            levelDisplay.innerText = "근성장 폭발 💪 (80%)";
            commentBox.style.background = "#05c46b";
            commentBox.innerHTML = `🔥 소모율 ${burnProgressPercent}% 돌파! 최고의 운동량으로 갓생러의 경지에 다다르고 있습니다.<br><button class="calc-btn" style="background:#1a1c23;" onclick="copyShareText('근성장 폭발 💪')">중간 기록 공유 📋</button>`;
        } else if (burnProgressPercent >= 60) {
            levelDisplay.innerText = "에너지 드라이브 ☕ (60%)";
            commentBox.style.background = "#3880ff";
            commentBox.innerHTML = `🏃‍♂️ 현재 ${burnProgressPercent}% 버닝 중! 야외 활동과 운동 루틴이 체지방 연소를 빠르게 가속화합니다.`;
        } else if (burnProgressPercent >= 40) {
            levelDisplay.innerText = "칼로리 브레이커 ⚡ (40%)";
            commentBox.style.background = "#575fcf";
            commentBox.innerHTML = `⏰ 소모율 ${burnProgressPercent}% 달성! 등산, 산책 등의 웰니스 라이프와 운동이 훌륭하게 결합 중입니다.`;
        } else if (burnProgressPercent >= 20) {
            levelDisplay.innerText = "시동 켜진 엔진 🏃‍♂️ (20%)";
            commentBox.style.background = "#ff5e57";
            commentBox.innerHTML = `🔋 스타트 가동 (${burnProgressPercent}%)! 가벼운 움직임과 스트레칭으로 신진대사 시동을 걸었습니다.`;
        } else {
            levelDisplay.innerText = "체력 보존 중 🛌 (0%)";
            commentBox.style.background = "#ff9f43";
            commentBox.innerHTML = "💤 체력을 아끼는 중이군요! 가벼운 활동 버튼부터 칩을 클릭해 퀘스트를 수행하세요.";
        }
    }
}

function saveProfileToStorage(gender, height, weight, age) {
    localStorage.setItem('cal_burner_gender', gender);
    localStorage.setItem('cal_burner_height', height);
    localStorage.setItem('cal_burner_weight', weight);
    localStorage.setItem('cal_burner_age', age);
}

function saveExerciseProgress(carbs, protein, fat) {
    localStorage.setItem('cal_burner_burned_carbs', carbs);
    localStorage.setItem('cal_burner_burned_protein', protein);
    localStorage.setItem('cal_burner_burned_fat', fat);
}

function loadSavedData() {
    if (localStorage.getItem('cal_burner_height')) {
        document.getElementById('profile-gender').value = localStorage.getItem('cal_burner_gender');
        document.getElementById('profile-height').value = localStorage.getItem('cal_burner_height');
        document.getElementById('profile-weight').value = localStorage.getItem('cal_burner_weight');
        document.getElementById('profile-age').value = localStorage.getItem('cal_burner_age');
        
        const gender = localStorage.getItem('cal_burner_gender');
        const height = parseFloat(localStorage.getItem('cal_burner_height'));
        const weight = parseFloat(localStorage.getItem('cal_burner_weight'));
        const age = parseFloat(localStorage.getItem('cal_burner_age'));
        
        let bmr = (gender === 'male') 
            ? 66.47 + (13.75 * weight) + (5 * height) - (6.76 * age)
            : 655.1 + (9.56 * weight) + (1.85 * height) - (4.68 * age);
            
        bmr = Math.round(bmr);
        startKcal = Math.round(bmr * 1.5);
        startCarbs = Math.round((startKcal * 0.5) / 4);
        startProtein = Math.round((startKcal * 0.2) / 4);
        startFat = Math.round((startKcal * 0.3) / 9);

        document.getElementById('target-kcal-display').innerText = startKcal.toLocaleString() + " kcal";
        document.getElementById('bmr-hint').innerText = `(기초대사량: ${bmr.toLocaleString()}kcal)`;

        document.getElementById('daily-carbs').value = localStorage.getItem('cal_burner_burned_carbs') || 0;
        document.getElementById('daily-protein').value = localStorage.getItem('cal_burner_burned_protein') || 0;
        document.getElementById('daily-fat').value = localStorage.getItem('cal_burner_burned_fat') || 0;
    }
}

function copyShareText(titleName) {
    const remainKcalText = document.getElementById('current-kcal').innerText;
    const shareMsg = `🔥 [칼로리 버너] 오늘 하루 탄단지 연소 인증!\n🎯 최종 달성 등급: ${titleName}\n🔋 남은 칼로리: ${remainKcalText}\n🧬 대학생 맞춤형 갓생 앱에서 오늘 나의 대사량을 완벽 제어했습니다!`;

    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(shareMsg).then(() => {
            alert("인증 문구가 클립보드에 복사되었습니다! 에타나 단톡방에 자랑해 보세요. 👍");
        }).catch(err => {
            fallbackCopyText(shareMsg); 
        });
    } else {
        fallbackCopyText(shareMsg);
    }
}

function fallbackCopyText(text) {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.top = "0";
    textArea.style.left = "0";
    textArea.style.position = "fixed";
    textArea.style.opacity = "0";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    try {
        const successful = document.execCommand('copy');
        if (successful) {
            alert("인증 문구가 클립보드에 복사되었습니다! 에타나 단톡방에 자랑해 보세요. 👍");
        } else {
            alert("복사에 실패했습니다. 브라우저 권한을 확인해 주세요.");
        }
    } catch (err) {
        alert("이 브라우저에서는 복사 기능을 지원하지 않습니다.");
    }
    document.body.removeChild(textArea);
}