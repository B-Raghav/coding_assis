# 🤖 RAG Coding Assistant

A local, privacy-focused coding assistant that uses **Retrieval-Augmented Generation (RAG)** to answer questions based on your own Jupyter Notebooks. Built with **Ollama (Mistral)**, **LangChain**, **FastAPI**, and **React**.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Python](https://img.shields.io/badge/python-3.12-blue.svg)
![React](https://img.shields.io/badge/react-19-blue.svg)
![Ollama](https://img.shields.io/badge/AI-Ollama-orange.svg)

## ✨ Features

- **📚 Custom Knowledge Base**: Ingests Jupyter Notebooks (`.ipynb`) to answer questions with specific context.
- **🔒 Local & Private**: Runs entirely on your machine using Ollama. No data leaves your system.
- **📓 Notebook-Style UI**: A beautiful, clean interface inspired by Jupyter Notebooks.
- **📝 Markdown & Code Rendering**: Syntax highlighting for code blocks with a one-click **Copy** feature.
- **⚡ Fast & Reactive**: Built with FastAPI and Vite for high performance.

## 🏗️ Architecture: How It Works

This project uses a RAG pipeline to ground the AI's responses in your data.

1.  **Ingestion (`backend/ingest.py`)**:
    - The system loads a Jupyter Notebook (e.g., `Introduction-to-NumPy.ipynb`).
    - It splits the notebook into smaller chunks (code cells and markdown text).
    - These chunks are embedded using a local model (`all-MiniLM-L6-v2`) and stored in a **ChromaDB** vector database.

2.  **Retrieval & Generation (`backend/main.py`)**:
    - When you ask a question, the system searches ChromaDB for the most relevant notebook chunks.
    - It retrieves these chunks and sends them along with your question to the **Ollama (Mistral)** model.
    - The model generates an answer based *only* on the provided context.

3.  **Frontend (`frontend/`)**:
    - A React application sends your question to the FastAPI backend.
    - It renders the streaming response in a chat interface designed to look like a coding environment.

## 🚀 Getting Started

### Prerequisites

- **[Ollama](https://ollama.com/)**: Installed and running.
- **Python 3.10+**: For the backend.
- **Node.js 18+**: For the frontend.

### 1. Setup Ollama

Pull the Mistral model (or any other model you prefer, just update `main.py`):

```bash
ollama pull mistral
ollama serve
```

### 2. Setup Backend

Navigate to the `backend` directory:

```bash
cd coding-assistant/backend
```

Create a virtual environment and install dependencies:

```bash
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt # (See below to create this)
# Or manually:
pip install fastapi uvicorn langchain langchain-community langchain-chroma langchain-core chromadb sentence-transformers bs4 nbformat
```

**Ingest Data:**
Place your `.ipynb` file in `coding-assistant/data/` and run:

```bash
python ingest.py
```

**Start the Server:**

```bash
uvicorn main:app --reload --port 8000
```

### 3. Setup Frontend

Navigate to the `frontend` directory:

```bash
cd coding-assistant/frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open your browser to `http://localhost:5173`.

## 📂 Project Structure

```
coding-assistant/
├── backend/
│   ├── chroma_db/          # Vector database storage
│   ├── ingest.py           # Script to parse notebooks and populate DB
│   ├── main.py             # FastAPI application & RAG logic
│   └── venv/               # Python virtual environment
├── frontend/
│   ├── src/
│   │   ├── App.jsx         # Main chat interface component
│   │   └── index.css       # Tailwind CSS styles
│   ├── package.json        # Frontend dependencies
│   └── vite.config.js      # Vite configuration
└── data/
    └── *.ipynb             # Your source Jupyter Notebooks
```

## 🛠️ Tech Stack

- **LLM**: [Ollama](https://ollama.com/) (Mistral)
- **Backend**: FastAPI, LangChain, ChromaDB
- **Frontend**: React, Vite, Tailwind CSS (v4), Lucide React
- **Embeddings**: SentenceTransformers (`all-MiniLM-L6-v2`)

## 🤝 Contributing

Feel free to fork this repository and submit pull requests. For major changes, please open an issue first to discuss what you would like to change.

## 📄 License

[MIT](https://choosealicense.com/licenses/mit/)
