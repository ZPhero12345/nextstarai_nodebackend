# NextStarAI Node.js Backend

NextStarAI backend service built with Node.js, Express, TypeScript, and Prisma ORM for MySQL database management, integrating with Gemini API and Python-based Machine Learning models (XGBoost) for predicting player positions.

---

## 📋 Prerequisites

Before setting up the project, make sure you have the following installed:

*   **Node.js** (v18 or higher / LTS recommended)
*   **MySQL Database Server**
*   **Python 3.x** (for running the XGBoost model prediction)
*   **npm** (or yarn / pnpm)

---

## 🛠️ Installation & Setup

### 1. Clone the project and install Node.js dependencies
Install the required project dependencies:

```bash
# Install package dependencies
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to create a new `.env` file:

```bash
cp .env.example .env
```

Open `.env` and configure your local settings:

```env
DATABASE_URL="mysql://USER:PASSWORD@localhost:3306/football_ai"
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
```
*   `DATABASE_URL`: Connection string for your MySQL database (Format: `mysql://<user>:<password>@<host>:<port>/<database_name>`)
*   `GEMINI_API_KEY`: API key for Google Generative AI (Gemini 2.5)

### 3. Setup database and Prisma Client
Generate the Prisma Client matching the current schema definition:

```bash
# Generate Prisma client code
npx prisma generate

# (Optional) If you need to push schema changes to database directly
# npx prisma db push
```

### 4. Setup Python Environment (for XGBoost model prediction)
The project includes a Python script (`predict_xgboost.py`) to predict player positions using a tuned XGBoost model. It is recommended to create a Python Virtual Environment:

```bash
# Create a virtual environment
python -m venv venv

# Activate the virtual environment
# On Windows (PowerShell):
.\venv\Scripts\Activate.ps1
# On macOS/Linux:
source venv/bin/activate

# Install required Python packages
pip install numpy pandas joblib pymysql python-dotenv xgboost scikit-learn
```

---

## 🚀 Running the Application

### Run in Development Mode
Start the local development server with hot-reloading (via `tsx watch`):

```bash
npm run dev
```

### Build and Run in Production Mode
Compile the TypeScript code to JavaScript and run the server:

```bash
# Build TypeScript code
npm run build

# Start the compiled production app
npm start
```

---

## 📂 Key Project Architecture

*   `src/main.ts` - Main entry point of the Node backend.
*   `src/routes/` - Houses the API routes (e.g., `gemini.ts` for AI-based analysis reports and saving results to MySQL).
*   `prisma/schema.prisma` - DB schemas and Prisma configs.
*   `predict_xgboost.py` - Python script that fetches data from the `input_model` table in MySQL and makes predictions via the XGBoost model.
