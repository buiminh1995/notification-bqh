# Notification App BQH

React + FastAPI + PostgreSQL app for managing notification records.

## Fields

- Nhãn hiệu
- Số đăng ký
- Khách hàng
- Ngày đăng ký
- Ngày hết hạn
- Ngày thông báo

## Run locally

Start PostgreSQL:

```bash
docker compose up -d postgres
```

Start the Python API:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Start the React app in another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

The API runs at `http://localhost:8000`. By default it connects to:

```text
postgresql+psycopg://postgres:postgres@localhost:55432/notification_app_bqh
```

Override it by creating `backend/.env`:

```env
DATABASE_URL=postgresql+psycopg://postgres:postgres@localhost:55432/notification_app_bqh
CORS_ORIGINS=http://localhost:5173
```
