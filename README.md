# NEURO-OPS | AI-Augmented DevSecOps Brain

**NeuroOps** is a production-grade AI co-pilot for DevSecOps teams. It leverages agentic AI and Retrieval-Augmented Generation (RAG) to automate security toil, analyze complex logs, and provide real-time threat intelligence.

---

## 🌐 The "W"s of NeuroOps

### WHAT is it?
An autonomous orchestration platform that acts as the "Brain" of your security infrastructure. It combines a multi-agent backend with a high-fidelity dashboard to monitor, reason about, and mitigate security risks.

### WHY was it built?
To solve the modern DevSecOps crisis: **Alert Fatigue**. 
Security teams are overwhelmed by thousands of alerts daily. NeuroOps filters the noise, reasons through anomalies using LLMs, and provides human-readable explanations and remediation steps.

### HOW does it work?
1. **The Brain (LangGraph)**: A supervisor agent routes requests to specialized nodes (Code Review, Log Intel, Threat Intel).
2. **Knowledge Base (RAG)**: Uses ChromaDB to ground AI responses in real-world security data (CVEs, OWASP).
3. **Reasoning Stream**: A WebSocket-driven UI that visualizes the AI's internal reasoning process in real-time.
4. **Local-First**: Designed to run anywhere—from local Docker setups to enterprise Kubernetes clusters.

---

## 🚀 Technology Stack

### Backend (The Brain)
- **Framework**: FastAPI (Async, high-performance)
- **Orchestration**: LangGraph (Stateful, cyclic agent workflows)
- **LLM**: Swappable (OpenAI, Anthropic, Ollama) via `ProviderFactory`
- **Memory**: Redis (Short-term) & PostgreSQL (Audit Logs)
- **Vector DB**: ChromaDB (Semantic search & RAG)

### Frontend (The Command Center)
- **Framework**: Next.js 16 (App Router, Server Components)
- **Styling**: Tailwind CSS v4 (Modern design tokens)
- **Animations**: Framer Motion (Smooth UI transitions)
- **Communication**: WebSockets (Real-time agent updates)

### Infrastructure
- **Containerization**: Docker & Docker Compose
- **Orchestration**: Kubernetes Ready (Helm charts coming soon)

---

## 🛠️ Getting Started

### 1. Requirements
- Python 3.11+
- Node.js 20+
- Docker & Docker Compose

### 2. Setup Environment
Copy the example environment file and add your API keys:
```bash
cp .env.example .env
```

### 3. Launch with Docker (Recommended)
```bash
cd infra
docker-compose up --build
```

### 4. Local Development
**Backend**:
```bash
cd backend
pip install -r requirements.txt
python main.py
```

**Frontend**:
```bash
cd frontend
npm install
npm run dev
```

---

## 🛡️ Security & Governance
- **Human-in-the-loop**: All agent recommendations require approval for sensitive actions.
- **Audit Logs**: Every agent decision is logged with reasoning and evidence.
- **Encryption**: Real-time streams are secured via standard protocols.

---

*NeuroOps: Automating the Thinking behind the Ops.*
