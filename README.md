# 🎬 DIORAMA1 — AI Isometric Miniature Generator

> 영화 제목을 입력하면 AI가 해당 영화의 **아이소메트릭 3D 미니어처 디오라마**를 자동으로 생성하는 웹 앱

🔗 **Live URL**: [https://jvibeschool.net/DIORAMA1/](https://jvibeschool.net/DIORAMA1/)

---

## 📐 Architecture

```
┌──────────────────────────────────────────────────────────┐
│                    FRONTEND (Browser)                    │
│              HTML5 + CSS3 + Vanilla JS                   │
│  ┌──────────┐  ┌──────────────┐  ┌──────────────────┐   │
│  │  Input   │──│  Status UI   │──│  Result / Gallery │   │
│  │  Section │  │  (Steps 1-2) │  │  (Lightbox Modal) │   │
│  └──────────┘  └──────────────┘  └──────────────────┘   │
└───────────────────────┬──────────────────────────────────┘
                        │ fetch (JSON)
┌───────────────────────▼──────────────────────────────────┐
│                   BACKEND (PHP 8.x)                      │
│  ┌────────────────────┐  ┌─────────────────────────┐     │
│  │ generate_prompt.php │  │ generate_image.php      │     │
│  │ (Step 1: Text Gen) │  │ (Step 2: Image Gen)     │     │
│  └────────┬───────────┘  └────────┬────────────────┘     │
│           │                       │                      │
│  ┌────────▼───────────────────────▼────────────────┐     │
│  │         Google Generative AI API                │     │
│  │   Model: nano-banana-pro-preview                │     │
│  │   (Gemini 3 Pro Image Preview)                  │     │
│  │                                                 │     │
│  │   Step 1: responseModalities=["TEXT"]            │     │
│  │   Step 2: responseModalities=["IMAGE","TEXT"]    │     │
│  └─────────────────────────────────────────────────┘     │
│                                                          │
│  ┌──────────┐  ┌───────────────┐  ┌──────────────────┐   │
│  │  db.php  │──│  MySQL DB     │──│  gallery.php     │   │
│  │ (conn)   │  │  (DIORAMA1)   │  │  (list items)    │   │
│  └──────────┘  └───────────────┘  └──────────────────┘   │
└──────────────────────────────────────────────────────────┘
                        │
┌───────────────────────▼──────────────────────────────────┐
│              INFRASTRUCTURE (AWS Lightsail)               │
│  Bitnami LAMP Stack / Apache / PHP-FPM / MySQL           │
│  SSL: Let's Encrypt (bncert-tool)                        │
└──────────────────────────────────────────────────────────┘
```

---

## 🗂️ Project Structure

```
DIORAMA1/
├── index.html              # 메인 SPA (Single Page Application)
├── style.css               # 전체 CSS (Glassmorphism, Gallery, Lightbox)
├── script.js               # 프론트엔드 로직 (API 호출, Trivia, Gallery)
├── db.php                  # MySQL 연결 설정
├── setup.php               # DB 테이블 초기화 스크립트
├── api/
│   ├── generate_prompt.php # Step 1: Gemini → 프롬프트 생성
│   ├── generate_image.php  # Step 2: Nano Banana Pro → 이미지 생성
│   └── gallery.php         # Gallery API: 생성된 디오라마 목록 조회
├── uploads/                # 생성된 이미지 저장 디렉토리 (서버)
├── AWS.txt                 # 서버 접속 정보 (⚠️ .gitignore 필수)
└── README.md               # 이 파일
```

---

## 🔧 Tech Stack

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| **Frontend** | HTML5, CSS3, Vanilla JS | - | 가벼운 SPA, Glassmorphism UI |
| **Backend** | PHP | 8.x | REST API, cURL 기반 AI 호출 |
| **Database** | MySQL | 8.x | 영화 제목, 프롬프트, 이미지 URL 저장 |
| **AI (Text)** | Nano Banana Pro Preview | Gemini 3 | 영화 분석 → 디오라마 프롬프트 생성 |
| **AI (Image)** | Nano Banana Pro Preview | Gemini 3 | 프롬프트 → 고품질 이미지 생성 |
| **AI (Fallback)** | Imagen 4.0 Preview | - | 이미지 생성 실패 시 대체 |
| **Server** | AWS Lightsail | Bitnami | Apache + PHP-FPM + MySQL |
| **SSL** | Let's Encrypt | - | HTTPS 자동 갱신 |
| **Font** | Google Fonts (Outfit) | 300,500,700 | 프리미엄 타이포그래피 |
| **Icons** | Font Awesome | 6.0 | UI 아이콘 |

---

## ⚙️ AI Pipeline Detail

### Step 1: Prompt Generation

```
[User Input]  →  nano-banana-pro-preview  →  [Diorama Prompt]
"Inception"       responseModalities:          "Isometric 3D miniature
                  ["TEXT"]                      diorama of Inception.
                  temperature: 0.9              A cute clay Cobb..."
```

**System Prompt** (요약):
- 영화의 아이코닉한 장면, 캐릭터, 소품을 분석
- 스타일 키워드: `isometric, 3D miniature, tilt-shift, clay, toy-like, 4K`
- 120단어 이내 영문 프롬프트 출력

### Step 2: Image Generation

```
[Diorama Prompt]  →  nano-banana-pro-preview  →  [Image File]
                     responseModalities:           uploads/diorama_X.jpg
                     ["IMAGE", "TEXT"]
                     temperature: 1.0
```

**처리 흐름**:
1. `nano-banana-pro-preview`로 이미지 생성 시도
2. 응답에서 `inlineData` (Base64) 추출
3. 서버 `uploads/` 디렉토리에 JPG/PNG 파일로 저장
4. 실패 시 `imagen-4.0-generate-preview-06-06` (Imagen 4) Fallback

**Thinking Model 대응**:
- `nano-banana-pro-preview`는 `thinking: true` 모델
- `parts[]` 배열에서 `thought: true`인 파트는 Skip
- 실제 콘텐츠(`text` 또는 `inlineData`)만 추출

---

## 🗄️ Database Schema

```sql
CREATE DATABASE IF NOT EXISTS DIORAMA1;

CREATE TABLE dioramas (
    id          INT(6) UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    movie_title VARCHAR(255) NOT NULL,          -- 입력된 영화 제목
    prompt_text TEXT NOT NULL,                   -- Gemini가 생성한 프롬프트
    image_url   LONGTEXT,                       -- 생성된 이미지 경로 또는 URL
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## 🚀 Deployment

### Prerequisites

- AWS Lightsail (Bitnami LAMP Stack)
- SSH Key (`SSHkey.pem`)
- Gemini API Key (Google AI Studio에서 발급)

### 초기 설정

```bash
# 1. SSH 키 권한 설정
chmod 400 /path/to/SSHkey.pem

# 2. 프로젝트 파일 업로드
scp -i SSHkey.pem -r DIORAMA1 bitnami@<SERVER_IP>:/home/bitnami/htdocs/

# 3. DB 테이블 생성
ssh -i SSHkey.pem bitnami@<SERVER_IP> "php /home/bitnami/htdocs/DIORAMA1/setup.php"

# 4. uploads 디렉토리 권한 설정
ssh -i SSHkey.pem bitnami@<SERVER_IP> "\
  sudo mkdir -p /opt/bitnami/apache/htdocs/DIORAMA1/uploads && \
  sudo chmod 777 /opt/bitnami/apache/htdocs/DIORAMA1/uploads"
```

### 코드 업데이트 배포

```bash
# 파일 업로드 후 OPCache 초기화를 위해 PHP-FPM 재시작 필수!
scp -i SSHkey.pem <files> bitnami@<SERVER_IP>:~/
ssh -i SSHkey.pem bitnami@<SERVER_IP> "\
  sudo cp ~/<files> /opt/bitnami/apache/htdocs/DIORAMA1/ && \
  sudo /opt/bitnami/ctlscript.sh restart php-fpm"
```

> ⚠️ **중요**: Bitnami PHP-FPM은 OPCache가 기본 활성화되어 있어, 파일 변경 후 반드시 `restart php-fpm`을 해야 반영됩니다.

---

## 🌐 API Reference

### `POST /api/generate_prompt.php`

영화 제목으로 디오라마 프롬프트를 생성합니다.

**Request**:
```json
{ "movie_title": "Inception" }
```

**Response (Success)**:
```json
{
  "id": 3,
  "prompt": "Isometric 3D miniature diorama of Inception. A cute clay Cobb figurine..."
}
```

**Response (Error)**:
```json
{
  "error": "Gemini API error",
  "http_code": 404,
  "details": "..."
}
```

---

### `POST /api/generate_image.php`

프롬프트로 디오라마 이미지를 생성합니다.

**Request**:
```json
{
  "id": 3,
  "prompt_text": "Isometric 3D miniature diorama of Inception..."
}
```

**Response (Success)**:
```json
{
  "id": 3,
  "image_url": "uploads/diorama_3_1770966422.jpg",
  "status": "completed"
}
```

**Response (Error)**:
```json
{
  "error": "Image generation failed",
  "nano_http": 500,
  "imagen_http": 0,
  "nano_response": "..."
}
```

---

### `GET /api/gallery.php`

생성된 디오라마 목록을 조회합니다 (최근 50개).

**Response**:
```json
{
  "items": [
    {
      "id": "3",
      "movie_title": "Inception",
      "prompt_text": "Isometric 3D miniature...",
      "image_url": "uploads/diorama_3_1770966422.jpg",
      "created_at": "2026-02-13 15:47:02"
    }
  ],
  "count": 1
}
```

---

## 🎨 Frontend Features

| Feature | Description |
|---------|------------|
| **Dark Glassmorphism UI** | `backdrop-filter: blur(16px)`, 반투명 카드 |
| **Animated Background** | 3개의 Gradient Globe가 부유하는 배경 |
| **Quick Pick Buttons** | 6개 인기 영화 원클릭 입력 |
| **2-Step Progress** | 프롬프트 생성 → 이미지 생성 실시간 상태 표시 |
| **Typing Effect** | 생성된 프롬프트를 타이핑 애니메이션으로 표시 |
| **3D Cube Loader** | 이미지 생성 대기 중 회전하는 3D 큐브 |
| **🎬 Movie Trivia** | 대기 중 50개 영화 상식 3.5초 간격 랜덤 표시 |
| **Gallery Grid** | 생성된 디오라마 그리드 보기 + 페이드인 애니메이션 |
| **Lightbox Modal** | 이미지 클릭 시 풀스크린 확대 + 프롬프트/날짜 표시 |
| **Copyable Error Box** | 에러 발생 시 빨간 박스 + 📋 Copy 버튼 |
| **Enter Key** | 입력창에서 Enter 키로 생성 시작 |
| **ESC Key** | 라이트박스 ESC 키로 닫기 |

---

## 🐛 Troubleshooting

| Issue | Cause | Solution |
|-------|-------|----------|
| `models/xxx is not found` | API 키에서 지원하지 않는 모델 | `curl .../v1beta/models?key=...`로 목록 확인 |
| `Empty response content` | Thinking 모델의 응답 구조 | `responseModalities` 명시, `thought` 파트 Skip |
| 파일 수정 후 반영 안됨 | PHP OPCache | `sudo /opt/bitnami/ctlscript.sh restart php-fpm` |
| DB 연결 실패 | MySQL 유저 권한 | `root` 유저 사용, 비밀번호는 `AWS.txt` 참고 |
| 이미지 저장 실패 | uploads/ 디렉토리 권한 | `sudo chmod 777 uploads/` |
| 302 Redirect on API call | HTTP → HTTPS 리다이렉트 | API 호출 시 `https://` 사용 |

---

## 📝 Development Notes

- **API Key 보안**: `AWS.txt`와 PHP 파일 내 API Key는 `.gitignore`에 반드시 추가
- **Image Storage**: Base64 → 파일 저장 방식 사용 (DB에는 상대 경로만 저장)
- **DB Column**: `image_url`은 `LONGTEXT`로 `ALTER TABLE` 처리됨
- **Model Selection**: `nano-banana-pro-preview`는 텍스트와 이미지를 동시에 생성 가능한 멀티모달 모델
- **Fallback Chain**: Nano Banana Pro → Imagen 4.0 → Placeholder

---

## 📄 License

This project is for educational purposes.

**Built by** jinhojung | **Powered by** Google Gemini 3 & Nano Banana Pro
