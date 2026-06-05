# Budget Management MKWW

배포용 클린 버전입니다. 실제 거래내역, 계좌, 자산/부채 데이터는 포함하지 않았고, 앱 내부의 샘플 데이터로 시작합니다.

## 실행

정적 웹앱이므로 `index.html`을 브라우저에서 열면 됩니다.

로컬 서버로 확인하려면:

```powershell
python -m http.server 5173
```

그리고 브라우저에서 `http://localhost:5173`으로 접속합니다.

## 배포

GitHub Pages, Netlify, Vercel 같은 정적 호스팅에 그대로 배포할 수 있습니다.

## 데이터 주의

개인 가계 데이터는 Git에 커밋하지 마세요. `.gitignore`에서 `data/`, `*.xlsx`, `*.csv`, `*.json`을 기본 제외했습니다.

사용자는 웹앱의 업로드 기능으로 각자 브라우저에서 데이터를 불러올 수 있으며, 데이터는 서버가 아니라 브라우저 `localStorage`에 저장됩니다.
