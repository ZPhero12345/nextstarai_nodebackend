# NextStarAI Node.js Backend

ระบบ Backend ของ NextStarAI พัฒนาด้วย Node.js, Express, TypeScript และ Prisma ORM สำหรับการจัดการฐานข้อมูล MySQL รวมถึงการเชื่อมต่อกับ Gemini API และโมเดลทำนายตำแหน่งผู้เล่นด้วย Machine Learning (XGBoost)

---

## 📋 ความต้องการของระบบ (Prerequisites)

ก่อนเริ่มใช้งาน กรุณาตรวจสอบให้แน่ใจว่าเครื่องของคุณได้ติดตั้งโปรแกรมต่อไปนี้เรียบร้อยแล้ว:

*   **Node.js** (แนะนำเวอร์ชัน 18 ขึ้นไป หรือ LTS)
*   **MySQL Database Server**
*   **Python 3.x** (สำหรับรันโมเดลทำนายผล XGBoost)
*   **npm** หรือ **yarn** / **pnpm**

---

## 🛠️ ขั้นตอนการติดตั้งและการตั้งค่า (Installation & Setup)

### 1. โคลนและติดตั้ง Dependencies ของ Node.js
ทำการติดตั้งแพ็กเกจต่าง ๆ ที่จำเป็นของโปรเจกต์:

```bash
# ติดตั้ง dependencies
npm install
```

### 2. ตั้งค่าไฟล์สภาพแวดล้อม (Environment Variables)
คัดลอกไฟล์ `.env.example` เพื่อสร้างไฟล์ `.env` ใหม่:

```bash
cp .env.example .env
```

จากนั้นเปิดไฟล์ `.env` และกำหนดค่าต่าง ๆ ให้ถูกต้อง:

```env
DATABASE_URL="mysql://USER:PASSWORD@localhost:3306/football_ai"
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
```
*   `DATABASE_URL`: URL สำหรับเชื่อมต่อฐานข้อมูล MySQL (รูปแบบ: `mysql://<user>:<password>@<host>:<port>/<database_name>`)
*   `GEMINI_API_KEY`: คีย์สำหรับใช้งาน Google Generative AI (Gemini 2.5)

### 3. ตั้งค่าฐานข้อมูลและ Prisma ORM
ทำการ Generate Prisma Client เพื่อเชื่อมต่อกับฐานข้อมูลตาม Schema ที่กำหนดไว้:

```bash
# สั่งสร้าง Prisma Client
npx prisma generate

# (ตัวเลือกเพิ่มเติม) หากต้องการสร้างตารางตาม Schema ในฐานข้อมูลที่ยังไม่มีตาราง
# npx prisma db push
```

### 4. ตั้งค่าสภาพแวดล้อม Python (สำหรับรัน XGBoost)
โปรเจกต์นี้มีสคริปต์ทำนายผลตำแหน่งผู้เล่นด้วย XGBoost (`predict_xgboost.py`) แนะนำให้สร้าง Virtual Environment และติดตั้งแพ็กเกจทาง Python:

```bash
# สร้าง Virtual Environment (แนะนำ)
python -m venv venv

# เปิดใช้งาน Virtual Environment
# บน Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# บน macOS/Linux:
source venv/bin/activate

# ติดตั้งแพ็กเกจที่จำเป็น
pip install numpy pandas joblib pymysql python-dotenv xgboost scikit-learn
```

---

## 🚀 การสั่งรันเซิร์ฟเวอร์ (Running the Application)

### รันในโหมดพัฒนา (Development Mode)
สำหรับพัฒนาโปรเจกต์ ตัวเซิร์ฟเวอร์จะทำการรีสตาร์ทอัตโนมัติเมื่อมีการบันทึกไฟล์ (ผ่าน `tsx watch`):

```bash
npm run dev
```

### บิลด์และรันโหมดโปรดักชัน (Production Mode)
เมื่อพร้อมนำขึ้นระบบจริง ให้บิลด์โค้ด TypeScript เป็น JavaScript และสั่งรัน:

```bash
# บิลด์ TypeScript
npm run build

# เริ่มทำงานเซิร์ฟเวอร์
npm start
```

---

## 📂 โครงสร้างของโปรเจกต์ที่สำคัญ

*   `src/main.ts` - จุดเริ่มต้นการทำงานของเซิร์ฟเวอร์ (Entry Point)
*   `src/routes/` - โฟลเดอร์เก็บ API Routes (เช่น `gemini.ts` สำหรับส่ง Prompt และบันทึกผลการวิเคราะห์ลง DB)
*   `prisma/schema.prisma` - โครงสร้างฐานข้อมูลและการตั้งค่า Prisma ORM
*   `predict_xgboost.py` - สคริปต์ Python สำหรับดึงข้อมูลจากตาราง `input_model` ใน MySQL มาทำการทำนายตำแหน่งผู้เล่นด้วยโมเดล XGBoost
