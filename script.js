document.addEventListener('DOMContentLoaded', () => {
    const movieInput = document.getElementById('movieTitle');
    const generateBtn = document.getElementById('generateBtn');
    const statusSection = document.getElementById('statusSection');
    const resultSection = document.getElementById('resultSection');
    const promptText = document.getElementById('promptText');
    const imageStatus = document.getElementById('imageStatus');
    const finalImage = document.getElementById('finalImage');
    const step1 = document.querySelector('.step-1');
    const step2 = document.getElementById('step2');
    const loader2 = document.getElementById('loader2');
    let triviaTimer = null;

    const trivia = [
        "🎬 타이타닉의 침몰 장면은 실제 배 크기의 90%로 제작된 세트에서 촬영되었다.",
        "🎬 토이스토리(1995)는 최초의 전편 CGI 장편 애니메이션이다.",
        "🎬 다크나이트의 히스 레저는 조커 역할 준비를 위해 한 달간 호텔에 혼자 칩거했다.",
        "🎬 아바타(2009)는 제작에 약 2억 3700만 달러가 투입되었다.",
        "🎬 인셉션에서 무중력 복도 장면은 실제로 회전하는 세트에서 촬영했다.",
        "🎬 반지의 제왕 3부작은 뉴질랜드에서 438일 연속 촬영되었다.",
        "🎬 매트릭스의 '불릿 타임' 효과는 120대의 카메라를 동시에 사용했다.",
        "🎬 쥬라기 공원의 공룡 울음소리는 코끼리, 호랑이 등 동물 소리를 합성한 것이다.",
        "🎬 라이온 킹(1994)의 '하쿠나 마타타'는 스와힐리어로 '걱정 없다'는 뜻이다.",
        "🎬 스타워즈의 R2-D2 소리는 신디사이저와 아기 옹알이를 섞어 만들었다.",
        "🎬 겨울왕국의 'Let It Go'는 하루 만에 작곡되었다.",
        "🎬 기생충(2019)은 아카데미 작품상을 수상한 최초의 비영어 영화다.",
        "🎬 ET의 유명한 자전거 비행 장면은 실제 자전거를 크레인으로 들어올려 촬영했다.",
        "🎬 조스(1975)의 상어 기계가 자주 고장나서 감독이 상어를 덜 보여주게 되었다.",
        "🎬 백 투 더 퓨처의 타임머신은 원래 냉장고였으나 자동차로 변경되었다.",
        "🎬 해리포터 시리즈에서 앨런 릭먼은 처음부터 스네이프의 결말을 알고 있었다.",
        "🎬 포레스트 검프에서 톰 행크스는 출연료 대신 수익 배분을 선택해 약 4천만 달러를 벌었다.",
        "🎬 인터스텔라의 블랙홀 시각화는 실제 물리학 논문으로 발표되었다.",
        "🎬 글래디에이터에서 콜로세움은 실제 크기의 1/3만 세트로 짓고 나머지는 CG로 처리했다.",
        "🎬 샤이닝의 유명한 'Here's Johnny!' 대사는 잭 니콜슨의 애드리브였다.",
        "🎬 월-E에서 주인공 로봇의 이름은 'Waste Allocation Load Lifter Earth-class'의 약자다.",
        "🎬 타이타닉에서 잭이 그린 로즈의 초상화는 실제로 제임스 카메론 감독이 직접 그렸다.",
        "🎬 올드보이(2003)는 칸 영화제 심사위원 대상을 수상했다.",
        "🎬 캐리비안의 해적에서 잭 스패로우의 걸음걸이는 키스 리처즈를 모델로 했다.",
        "🎬 쇼생크 탈출은 개봉 당시 흥행에 실패했지만 비디오로 대성공을 거뒀다.",
        "🎬 센과 치히로의 행방불명은 아카데미 장편 애니메이션상을 수상한 최초의 일본 애니메이션이다.",
        "🎬 어벤져스: 엔드게임의 전 세계 흥행 수익은 약 28억 달러다.",
        "🎬 조커(2019)에서 호아킨 피닉스는 촬영을 위해 약 24kg을 감량했다.",
        "🎬 매드맥스: 분노의 도로에서 폭발 장면의 80%는 실제 스턴트다.",
        "🎬 업(Up)의 오프닝 몽타주는 대사 없이 관객을 울린 가장 유명한 장면 중 하나다.",
        "🎬 블레이드 러너 2049의 촬영지 중 하나는 부다페스트의 폐건물이다.",
        "🎬 킹콩(1933)은 스톱모션 애니메이션의 걸작으로 평가받는다.",
        "🎬 이터널 선샤인에서 짐 캐리는 대부분의 장면을 1~2테이크로 촬영했다.",
        "🎬 노인을 위한 나라는 없다에서 안톤 시거의 헤어스타일은 스페인 매춘부 사진에서 영감을 받았다.",
        "🎬 고질라(1954)는 핵무기에 대한 일본의 공포를 반영한 영화다.",
        "🎬 위대한 쇼맨의 'This Is Me'는 키아라 세틀이 오디션에서 불러 즉석 캐스팅되었다.",
        "🎬 매트릭스의 녹색 코드는 실제로 일본어 카타카나와 숫자를 조합한 것이다.",
        "🎬 라라랜드의 오프닝 고속도로 장면은 실제 LA 고속도로를 2일간 통제하여 촬영했다.",
        "🎬 다크 나이트 라이즈의 베인 목소리는 톰 하디가 아일랜드 복서 목소리를 참고했다.",
        "🎬 인디아나 존스의 유명한 채찍 장면에서 해리슨 포드가 실제로 채찍을 다뤘다.",
        "🎬 코코(2017)는 멕시코의 '죽은 자의 날' 축제를 정확하게 묘사하여 극찬을 받았다.",
        "🎬 셔터 아일랜드의 반전을 위해 디카프리오는 의도적으로 불안한 연기를 했다.",
        "🎬 스파이더맨: 노 웨이 홈은 역대 6번째로 높은 전 세계 흥행을 기록했다.",
        "🎬 엘리멘탈(2023)의 물과 불 캐릭터 렌더링에는 새로운 시뮬레이션 기술이 사용되었다.",
        "🎬 듄(2021)의 모래벌레 장면 촬영에는 요르단의 실제 사막이 사용되었다.",
        "🎬 블랙 팬서는 아프리카 미래주의(Afrofuturism)를 대중화한 작품으로 평가받는다.",
        "🎬 이웃집 토토로의 고양이 버스는 미야자키 하야오가 버스에서 잠든 고양이를 보고 영감을 받았다.",
        "🎬 짧은 영화 역사상 최초의 유성 영화는 1927년 '재즈 싱어'다.",
        "🎬 존 윅 시리즈에서 키아누 리브스는 실제로 전술 사격 훈련을 받았다.",
        "🎬 오징어 게임은 넷플릭스 역사상 가장 많이 시청된 시리즈 중 하나다."
    ];

    // Enter key support
    movieInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') generateBtn.click();
    });

    // Quick pick buttons
    document.querySelectorAll('.pick-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            movieInput.value = btn.dataset.movie;
            movieInput.focus();
            btn.style.borderColor = 'var(--primary)';
            btn.style.color = '#fff';
        });
    });

    generateBtn.addEventListener('click', async () => {
        const title = movieInput.value.trim();
        if (!title) {
            movieInput.focus();
            movieInput.style.boxShadow = '0 0 0 2px rgba(255,0,100,0.5)';
            setTimeout(() => movieInput.style.boxShadow = 'none', 1500);
            return;
        }

        // Disable button during generation
        generateBtn.disabled = true;
        generateBtn.querySelector('span').textContent = 'Generating...';

        // Reset UI
        resultSection.classList.add('hidden');
        statusSection.classList.remove('hidden');
        step1.classList.add('active');
        step2.classList.add('disabled');
        step2.classList.remove('active');
        loader2.classList.add('hidden');

        promptText.textContent = "🧠 Analyzing movie themes with Nano Banana Pro...";
        imageStatus.textContent = "Waiting for prompt...";

        // Clear previous errors
        const oldErr = document.getElementById('errorBox');
        if (oldErr) oldErr.remove();

        try {
            // ===== Step 1: Generate Prompt =====
            const promptResponse = await fetch('api/generate_prompt.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ movie_title: title })
            });
            const promptRawText = await promptResponse.text();
            let promptData;
            try {
                promptData = JSON.parse(promptRawText);
            } catch (e) {
                throw new Error('[Step1 Parse Error] HTTP ' + promptResponse.status + '\n' + promptRawText);
            }

            if (promptData.error) {
                throw new Error('[Step1] ' + JSON.stringify(promptData, null, 2));
            }

            const promptId = promptData.id;
            const promptContent = promptData.prompt;

            // Typing effect for prompt
            typeEffect(promptText, '✅ ' + promptContent, 15);

            // ===== Step 2: Generate Image =====
            step1.classList.remove('active');
            step2.classList.remove('disabled');
            step2.classList.add('active');
            loader2.classList.remove('hidden');
            imageStatus.textContent = "🎨 Nano Banana Pro is rendering your diorama...";

            // Start trivia rotation
            showTrivia();
            triviaTimer = setInterval(showTrivia, 3500);

            const imageResponse = await fetch('api/generate_image.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: promptId, prompt_text: promptContent })
            });
            const imageRawText = await imageResponse.text();
            let imageData;
            try {
                imageData = JSON.parse(imageRawText);
            } catch (e) {
                throw new Error('[Step2 Parse Error] HTTP ' + imageResponse.status + '\n' + imageRawText);
            }

            if (imageData.error) {
                throw new Error('[Step2] ' + JSON.stringify(imageData, null, 2));
            }

            // Show Result
            finalImage.src = imageData.image_url;
            step2.classList.remove('active');
            loader2.classList.add('hidden');
            imageStatus.textContent = "✅ Rendering Complete!";

            resultSection.classList.remove('hidden');
            resultSection.scrollIntoView({ behavior: 'smooth' });

            // Stop trivia
            clearInterval(triviaTimer);
            removeTriviaBox();

        } catch (error) {
            console.error('Error:', error.message);
            showError(error.message);
            step1.classList.remove('active');
            step2.classList.remove('active');
            loader2.classList.add('hidden');
            clearInterval(triviaTimer);
            removeTriviaBox();
        } finally {
            generateBtn.disabled = false;
            generateBtn.querySelector('span').textContent = 'Generate';
        }
    });

    function typeEffect(element, text, speed) {
        element.textContent = "";
        let i = 0;
        const timer = setInterval(() => {
            if (i < text.length) {
                element.textContent += text.charAt(i);
                i++;
            } else {
                clearInterval(timer);
            }
        }, speed);
    }

    function showError(msg) {
        const old = document.getElementById('errorBox');
        if (old) old.remove();

        const box = document.createElement('div');
        box.id = 'errorBox';
        box.style.cssText = `
            margin-top:1rem; padding:1rem; border-radius:12px;
            background:rgba(255,50,50,0.1); border:1px solid rgba(255,50,50,0.4);
            position:relative; word-break:break-all;
        `;

        const pre = document.createElement('pre');
        pre.style.cssText = `
            color:#ff6b6b; font-size:0.82rem; white-space:pre-wrap;
            margin:0; max-height:300px; overflow-y:auto;
            font-family:'Outfit',monospace; user-select:text;
        `;
        pre.textContent = '❌ ' + msg;

        const copyBtn = document.createElement('button');
        copyBtn.textContent = '📋 Copy';
        copyBtn.style.cssText = `
            position:absolute; top:8px; right:8px;
            background:rgba(255,255,255,0.15); border:1px solid rgba(255,255,255,0.2);
            color:#fff; padding:4px 10px; border-radius:6px;
            cursor:pointer; font-size:0.75rem;
        `;
        copyBtn.onclick = () => {
            navigator.clipboard.writeText(msg).then(() => {
                copyBtn.textContent = '✅ Copied!';
                setTimeout(() => copyBtn.textContent = '📋 Copy', 2000);
            });
        };

        box.appendChild(pre);
        box.appendChild(copyBtn);
        statusSection.after(box);
        box.scrollIntoView({ behavior: 'smooth' });
    }

    function showTrivia() {
        const fact = trivia[Math.floor(Math.random() * trivia.length)];
        let box = document.getElementById('triviaBox');
        if (!box) {
            box = document.createElement('div');
            box.id = 'triviaBox';
            box.style.cssText = `
                margin-top:1rem; padding:1rem 1.2rem; border-radius:14px;
                background:rgba(0,243,255,0.06); border:1px solid rgba(0,243,255,0.15);
                animation: triviaFade 0.5s ease;
            `;
            // Add animation keyframe
            if (!document.getElementById('triviaStyle')) {
                const style = document.createElement('style');
                style.id = 'triviaStyle';
                style.textContent = `
                    @keyframes triviaFade { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
                `;
                document.head.appendChild(style);
            }
            step2.after(box);
        }
        box.style.animation = 'none';
        box.offsetHeight; // trigger reflow
        box.style.animation = 'triviaFade 0.5s ease';
        box.innerHTML = `<p style="color:#8bb8c4; font-size:0.88rem; margin:0; line-height:1.5;"><span style="color:var(--primary); font-weight:700;">💡 알고 계셨나요?</span><br>${fact}</p>`;
    }

    function removeTriviaBox() {
        const box = document.getElementById('triviaBox');
        if (box) box.remove();
    }
});

function downloadImage() {
    const img = document.getElementById('finalImage');
    const link = document.createElement('a');
    link.href = img.src;
    link.download = 'diorama_4k.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function shareImage() {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
        alert('🔗 Link copied to clipboard!');
    }).catch(() => {
        alert('URL: ' + url);
    });
}

// ===== Gallery Functions =====
let galleryLoaded = false;

function toggleGallery() {
    const section = document.getElementById('gallerySection');
    const btn = document.getElementById('galleryToggle');

    if (section.classList.contains('hidden')) {
        section.classList.remove('hidden');
        btn.classList.add('active');
        if (!galleryLoaded) loadGallery();
        section.scrollIntoView({ behavior: 'smooth' });
    } else {
        section.classList.add('hidden');
        btn.classList.remove('active');
    }
}

async function loadGallery() {
    const grid = document.getElementById('galleryGrid');
    const countEl = document.getElementById('galleryCount');

    try {
        const res = await fetch('api/gallery.php');
        const data = await res.json();
        galleryLoaded = true;

        if (!data.items || data.items.length === 0) {
            grid.innerHTML = '<p class="gallery-empty">🎬 아직 생성된 디오라마가 없습니다.<br>첫 번째 디오라마를 만들어보세요!</p>';
            countEl.textContent = '0 items';
            return;
        }

        countEl.textContent = data.count + ' items';
        grid.innerHTML = '';

        data.items.forEach((item, i) => {
            const card = document.createElement('div');
            card.className = 'gallery-item';
            card.style.animationDelay = (i * 0.08) + 's';
            card.onclick = () => openLightbox(item);

            const date = new Date(item.created_at).toLocaleDateString('ko-KR', {
                month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
            });

            card.innerHTML = `
                <img src="${item.image_url}" alt="${item.movie_title}" loading="lazy">
                <div class="gallery-item-info">
                    <h4>🎬 ${item.movie_title}</h4>
                    <span>${date}</span>
                </div>
            `;
            grid.appendChild(card);
        });
    } catch (e) {
        grid.innerHTML = '<p class="gallery-loading">❌ Failed to load gallery</p>';
    }
}

function openLightbox(item) {
    const lb = document.getElementById('lightbox');
    document.getElementById('lightboxImg').src = item.image_url;
    document.getElementById('lightboxTitle').textContent = '🎬 ' + item.movie_title;
    document.getElementById('lightboxPrompt').textContent = item.prompt_text;

    const date = new Date(item.created_at).toLocaleString('ko-KR');
    document.getElementById('lightboxDate').textContent = date;

    lb.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

function closeLightbox(e) {
    if (e && e.target !== e.currentTarget) return;
    document.getElementById('lightbox').classList.add('hidden');
    document.body.style.overflow = '';
}

// ESC key to close lightbox
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
});
