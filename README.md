# Unikernal v9.1 – FreeStack Polyglot Interoperability Engine

Unikernal v9.1 is a production-ready upgrade of v9, adding fault tolerance, distributed mesh networking, and enterprise-grade features while maintaining the FreeStack architecture (Groq, HuggingFace, ElevenLabs).

## 🚀 New Features in v9.1

### 1. Fault Tolerance
- **Retries**: Automatic retries with exponential backoff for failed tool executions.
- **Dead Letter Queue (DLQ)**: Failed messages are captured in an in-memory DLQ for inspection.
- **Configuration**: Set `maxRetries` and `backoffMs` in tool config.

### 2. Mesh Networking
- **Distributed Nodes**: Run multiple Unikernal instances as a mesh.
- **Message Forwarding**: Seamlessly route messages to remote nodes via `target.nodeId`.
- **Node Registry**: Define mesh topology in `config/mesh.nodes.yaml`.

### 3. Hot-Reloading
- **Zero-Downtime Updates**: Modify `config/tools.yaml` or flow definitions at runtime.
- **Auto-Reload**: Changes are detected and applied instantly without restarting the server.

### 4. ETL Framework
- **Data Pipelines**: Built-in support for Extract-Transform-Load workflows.
- **New Tools**: `etl:fileSource` and `etl:fileSink` for file operations.
- **Data Passing**: Use `inputFrom` in flows to pass data between steps.

### 5. Zero-Trust Security
- **Policy Engine**: Enforces "deny by default" access control.
- **Scopes**: Tools can require specific scopes (`scopesRequired`).
- **Role-Based Access**: Granular control over who can execute what.

---

## 🛠️ Installation & Setup

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment**:
   Ensure your `.env` file has the required API keys (Groq, HuggingFace, ElevenLabs).

3. **Configure Mesh (Optional)**:
   Edit `config/mesh.nodes.yaml` to define your cluster.

4. **Run Server**:
   ```bash
   npm run dev
   ```

---

## 🔌 API Endpoints

### Mesh Routing (New)
Forward a message to a specific node:
```bash
curl -X POST http://localhost:3000/api/route \
  -H "Content-Type: application/json" \
  -d '{
    "udl": {
      "type": "call",
      "origin": { "adapter": "http" },
      "target": { "nodeId": "node-2", "adapter": "language:python", "resource": "python:sum_numbers" },
      "payload": { "numbers": [1, 2, 3] }
    }
  }'
```

### ETL Pipeline
Run the log normalization example:
```bash
# Create a dummy log file
echo "[ERROR] Database connection failed" > test.log

# Run the flow (via API or internal call)
# (See config/flows/etl_log_normalization.yaml)
```

### Voice TTS Endpoint
Test text-to-speech with different formats:

**JSON Format (PowerShell):**
```powershell
Invoke-WebRequest -Method Post -Uri "http://localhost:3001/api/voice/tts" `
  -ContentType "application/json" `
  -Body '{"text":"Hello from Unikernal v9.1"}' `
  -OutFile "reply.mp3"
```

**Plain Text Format (PowerShell):**
```powershell
Invoke-WebRequest -Method Post -Uri "http://localhost:3001/api/voice/tts" `
  -ContentType "text/plain" `
  -Body "Hello from Unikernal v9.1 plain text" `
  -OutFile "reply-plain.mp3"
```

**Using curl (Linux/Mac/WSL):**
```bash
# JSON format
curl -X POST http://localhost:3001/api/voice/tts \
  -H "Content-Type: application/json" \
  -d '{"text":"Hello from Unikernal v9.1"}' \
  --output reply.mp3

# Plain text format
curl -X POST http://localhost:3001/api/voice/tts \
  -H "Content-Type: text/plain" \
  -d "Hello from Unikernal v9.1 plain text" \
  --output reply-plain.mp3
```

---

## 🛡️ Security

Unikernal v9.1 enforces a Zero-Trust model. By default, tools with `scopesRequired` will deny access unless the UDL message contains the matching scopes in `security.scope`.

---

## 📊 Observability

Structured logs are output to the console with color-coding and trace IDs:
- `[LLM]`: Provider, model, latency, tokens
- `[TOOL]`: Adapter, tool ID, latency, success/fail
- `[FLOW]`: Flow ID, steps executed, duration

---

## 📂 Project Structure

```
unikernal-v9/
├── core/               # UDL/UDM definitions
├── kernel/
│   ├── routing/        # Kernel, FlowEngine, DLQ
│   ├── mesh/           # NodeIdentity, Registry, Forwarder
│   ├── security/       # PolicyEngine
│   ├── runtime/        # HotReloader
│   └── agents/         # AI Agents
├── adapters/           # LLM, Language, Voice
├── api/                # HTTP & Voice servers
├── config/             # Configuration files
└── scripts/            # Entry points
```

## 🏥 Troubleshooting & Hardening

Unikernal v9.1 includes self-diagnostics and robust configuration to handle API changes.

### 1. Doctor Script
Run the doctor to check your environment, keys, ports, and connectivity:
```bash
npm run doctor
```
If you see ❌, follow the hints provided in the output.

### 2. Functional API Tests
Run a quick functional test against the running server:
```bash
npm run test:api
```

### 3. Common Problems & Fixes

**Groq Model Decommissioned (400)**
- **Symptom**: API returns `error: "Groq Model Decommissioned..."`.
- **Fix**: Update `GROQ_MODEL_CHAT` or `GROQ_MODEL_CODE` in `.env` to a supported model (e.g., `llama-3.3-70b-versatile`). Or edit `config/llm.runtime.json`.

**HuggingFace Endpoint Deprecated (410)**
- **Symptom**: Error mentions `api-inference.huggingface.co`.
- **Fix**: Update `HF_BASE_URL` in `.env` to `https://router.huggingface.co/hf-inference/models`.

**HuggingFace Connectivity Issues**
- **Fix**: If HF is unstable, disable it by setting `HF_ENABLED=false` in `.env` or `config/llm.runtime.json`. Unikernal will rely solely on Groq.

**Port in Use (EADDRINUSE)**
- **Symptom**: Server fails to start.
- **Fix**: Change `PORT` in `.env` (default is 3000). Voice server runs on `PORT + 1`.

**Auth Errors**
- **Fix**: Verify `GROQ_API_KEY` and `HUGGINGFACE_API_KEY` in `.env`.

**TTS "text is required" Error**
- **Symptom**: `/api/voice/tts` returns `{"error":"text is required"}` even with valid JSON.
- **Cause**: Missing body parsing middleware or incorrect Content-Type header.
- **Fix**: Ensure you're sending one of:
  - `Content-Type: application/json` with body `{"text":"your text"}`
  - `Content-Type: text/plain` with body `your text`
  - The voice server now supports all formats automatically (fixed in v9.1).

**ElevenLabs Voice Errors**
- **Symptom**: TTS fails with auth or API errors.
- **Fix**: Verify `ELEVENLABS_API_KEY` and `ELEVENLABS_VOICE_ID` in `.env`. Get valid credentials from ElevenLabs console.

### 4. Configuration

**LLM Settings** are centralized in `config/llm.runtime.json` but can be overridden by environment variables:
- `GROQ_MODEL_CHAT`
- `GROQ_MODEL_CODE`
- `HF_ENABLED` (true/false)
- `HF_BASE_URL`
- `HF_MODEL_CHAT`
- `HF_MODEL_CODE`

**ElevenLabs Voice Settings** (in `.env`):
- `ELEVENLABS_API_KEY` - Your ElevenLabs API key (required)
- `ELEVENLABS_VOICE_ID` - Voice ID to use for TTS (required)
- `ELEVENLABS_MODEL_ID` - TTS model (optional, defaults to `eleven_turbo_v2`)
  - Common models: `eleven_turbo_v2`, `eleven_multilingual_v2`, `eleven_monolingual_v1`

## 📄 License

MIT
