# 🛡️ Autonomous E-Commerce Fraud Mitigation Agent

## 📌 1. Project Title & Overview

Welcome to the **Autonomous E-Commerce Fraud Mitigation Agent**. In the fast-paced world of digital commerce, manual fraud auditing is a critical bottleneck. Human teams cannot keep pace with instant transaction threats, resulting in delayed shipping, costly chargebacks (averaging $125 per dispute), and lost customer trust.

This project introduces a fully autonomous AI workflow designed to evaluate high-risk transaction alerts in real-time. By leveraging **LangChain** and **LangGraph**, the agent instantly accesses order telemetry, cross-references critical fraud signals (like IP origin vs. shipping destination mismatches), and delivers a definitive "Safe" or "Unsafe" verdict without human intervention. In our primary test case, the agent successfully audits a high-risk transaction (Order #9921) exhibiting geographical mismatches and suspicious account age metrics.

---

## 🏗️ 2. System Architecture

The core of this solution is built on a ReAct (Reasoning and Acting) agent architecture, orchestrated via LangGraph.

*   **Data Layer (`database.py`):** Acts as our simulated telemetry store. It holds mock transaction data including shipping countries, IP origins, account ages, and historical chargebacks.
*   **Tooling Layer (LangChain):** Serves as the agent's hands. We define an `@tool` named `investigate_tool` that enables the Large Language Model (LLM) to look up specific order IDs in the database.
*   **Orchestration Layer (LangGraph):** Acts as the agent's brain. It constructs a looping state machine (`StateGraph`) that routes the workflow: 
    1.  **Investigator Node:** The LLM analyzes the prompt and decides if it needs data.
    2.  **Tool Node:** If data is needed, LangGraph executes the `investigate_tool`.
    3.  **Loop/Verdict:** The graph feeds the tool's output back to the Investigator Node. This loop continues until the agent has enough context to issue a final fraud assessment.

---

## 🚀 3. Environment Setup & Replication Instructions

To evaluate the pipeline on your local machine, follow these steps to replicate the environment.

### Prerequisites
*   Python 3.12+ installed on your system.

### Step 1: Install Dependencies
Open your terminal and run the following command to install the required libraries:
```bash
pip install python-dotenv langchain-core langchain-openai langchain-groq langgraph
```

### Step 2: Configure API Keys
Create a file named `triluxo exprmt.env` (or `.env`) in the root directory. You must configure two API keys to run the comparative experiment:

```env
# Groq API Key for Llama-3.3-70B
GROQ_API_KEY=your_groq_api_key_here

# GLM API Key for GLM-4.7-Flash (ZhiPu / BigModel)
GLM_API_KEY=your_glm_api_key_here
```

### Step 3: Execute the Pipeline
Run the main experiment script to launch both the closed-source and open-source agents:
```bash
python run_experiment.py
```
You will see the step-by-step reasoning trace printed to the terminal for both models.

---

## 🤖 4. AI Tool Decision Log

**Requirement Met:** *AI Tool Policy / Decision Log*

This project was developed with the assistance of an AI coding agent. Below is a transparent log of how the AI was utilized, what suggestions were accepted/rejected, and which architectural decisions were driven manually.

*   **Scaffolding & Boilerplate (Accepted):** The AI assistant was heavily utilized to generate the initial LangGraph scaffolding, the `python-pptx` presentation generation script, and the foundational ReAct agent loop logic. This significantly accelerated the prototyping phase.
*   **Model Integration via Wrapper (Accepted):** To optimize package size and standard integration, we accepted the AI's architecture suggestion to route the GLM-4 model through LangChain's existing `ChatOpenAI` wrapper (using the OpenAI-compatible endpoint) rather than installing a heavy, proprietary GLM SDK.
*   **Local Execution (Rejected):** An initial consideration was to run the open-source Llama 3 model entirely locally using Ollama. This was rejected to protect local hardware RAM constraints. Instead, we architected the open-source branch to use **Groq's cloud infrastructure** (via `ChatGroq`), securing ultra-low latency while maintaining the cost-efficiency of open-source models.
*   **Manual Architectural Decisions (Hand-Crafted):** 
    *   **Data Schema:** The custom transaction data fields inside `database.py` (specifically separating `shipping_country` and `ip_country` to trigger logical geographic mismatches) were designed entirely by hand to ensure a robust evaluation scenario.
    *   **Graph Routing Logic:** The implementation of the `tools_condition` fallback routing in LangGraph was manually directed to ensure the agent could cleanly exit the loop upon reaching a verdict.

---

## ⚖️ 5. Evaluation & Architectural Trade-offs

This experiment directly benchmarked a closed-source model (**GLM-4.7-Flash**) against a leading open-source model (**Llama-3.3-70B-Versatile via Groq**). 

| Dimension | GLM-4.7-Flash (Closed-Source) | Llama-3.3-70B (Open-Source via Groq) | Conclusion |
| :--- | :--- | :--- | :--- |
| **Accuracy / Reasoning** | **Excellent.** Exhibited perfect tool awareness (1 call) and provided a highly detailed, business-ready verdict citing specific risk factors. | **Acceptable, but flawed.** Identified the fraud, but got stuck in a redundant tool-calling loop (5x calls) before issuing a brief, one-line verdict. | **GLM Wins.** Better suited for compliance reporting requiring deep reasoning. |
| **Latency** | **Moderate.** Standard API round-trip overhead. | **Ultra-Fast.** Groq's LPU architecture delivers inference at exceptional speeds. | **Llama Wins.** Crucial for real-time transaction blocking. |
| **Cost-Efficiency** | **Variable.** Pay-per-token API costs scale linearly with transaction volume. | **High.** Operates on free/low-cost cloud tiers, or eliminates variable costs entirely if eventually self-hosted. | **Llama Wins.** Highly scalable for high-volume e-commerce. |
| **Privacy / Security** | **Low.** PII and order data must be sent externally to third-party APIs. | **High.** Can be deployed on-premise or in private VPCs to ensure complete data sovereignty. | **Llama Wins.** Essential for handling sensitive financial data. |

**Final Verdict for Production:** The open-source model on Groq is highly attractive for its latency and cost, but its tendency to loop redundantly requires guardrails. To deploy Llama 3 in production, we must implement **Graph-Based State Management** (using LangGraph's recursion limits) and a strong system prompt to enforce clean loop exits. GLM remains the superior choice for offline, deep-dive compliance audits.
