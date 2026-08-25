# Enterprise.AI QMS - AI-Powered Quality Assurance Module

An intelligent, full-stack Quality Management System (QMS) designed for pharmaceutical API & FDF customer complaint intake. This application leverages an agentic AI workflow to extract structured data from raw emails or PDFs, autonomously assess risk, suggest corrective actions, and securely log data to a cloud database.

## 🚀 Key Features

* **Intelligent Data Extraction:** Upload PDF incident reports or paste raw email text. The LangGraph + Groq LLM pipeline instantly parses the unstructured text into 15 strict database fields.
* **AI QA Copilot:** Automatically generates safety Risk Assessments and suggested CAPA (Corrective and Preventive Actions) based on the context of the complaint.
* **Conversational Editing:** Need to update a field? Just type a command (e.g., *"Update the quantity to 50"*). The context-aware AI updates only the requested fields without wiping the rest of the form.
* **Bulletproof Duplicate Detection:** Automatically queries the PostgreSQL database (case-insensitive) to warn the user and hard-block duplicate submissions of the same batch/customer combo.
* **Reactive Global State:** Powered by Redux Toolkit, ensuring the UI updates the exact millisecond the AI finishes processing.

## 🛠️ Tech Stack

**Frontend:**
* React.js (Vite)
* Redux Toolkit (Global State Management)
* Tailwind CSS (Styling with Google 'Inter' font)
* Axios

**Backend:**
* Python (FastAPI)
* LangGraph (Agentic Workflow Routing)
* Groq API (Llama-3-70b-versatile LLM)
* PyPDF2 (Document Parsing)

**Database:**
* Neon (Serverless Cloud PostgreSQL)
* SQLAlchemy (ORM with `pool_pre_ping` for serverless optimization)
* Pydantic (Strict AI output validation)

---

## ⚙️ Local Setup & Installation

### Prerequisites
* Node.js (v18+)
* Python (3.9+)
* A Groq API Key
* A Neon PostgreSQL connection string

### 1. Backend Setup
Open a terminal and navigate to the `backend` folder:

```bash
# Create a virtual environment
python -m venv .venv

# Activate the virtual environment
# On Windows:
.\.venv\Scripts\activate
# On Mac/Linux:
source .venv/bin/activate

# Install dependencies (Assuming you have a requirements.txt, or install manually)
pip install fastapi uvicorn sqlalchemy psycopg2-binary pydantic langgraph langchain-groq PyPDF2 python-multipart

# Create your .env file
touch .env