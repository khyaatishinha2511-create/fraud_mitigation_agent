"""
run_experiment.py
-----------------
Side-by-side fraud-investigation experiment comparing a closed-source
model (GLM-4 via OpenAI-compatible API) against an open-source model
(Llama 3.3 70B via Groq).

Each model gets the same prompt and the same tool.  The full agent
trace is printed so you can compare reasoning paths.
"""

import os
from pathlib import Path
from dotenv import load_dotenv

# Load API keys from the env file sitting next to this script.
load_dotenv(Path(__file__).parent / "triluxo exprmt.env")

from langchain_core.messages import HumanMessage
from langchain_core.tools import tool
from langchain_openai import ChatOpenAI
from langchain_groq import ChatGroq
from langgraph.prebuilt import create_react_agent

from database import fetch_order_details

# ── Tool definition ──────────────────────────────────────────────────
# Wrapping the database lookup as a LangChain tool so the ReAct agent
# can discover its name, description, and parameter schema.

@tool
def investigate_tool(order_id: str) -> str:
    """Fetch full details for a given order ID from the mock database.

    Use this tool to retrieve shipping country, IP country, account age,
    chargeback history, and other attributes needed to decide whether
    an order is fraudulent.

    Args:
        order_id: The unique order identifier, e.g. "ORDER_9921".

    Returns:
        A string containing all order fields, or an error message if
        the order ID does not exist.
    """
    return str(fetch_order_details(order_id))


# ── Helper: run one full agent test ──────────────────────────────────

def execute_test(llm_instance, model_name: str) -> None:
    """Create a ReAct agent, send it a fraud-check prompt, and print
    every intermediate step so we can inspect the reasoning trace.

    Args:
        llm_instance: A LangChain chat model (already configured).
        model_name:   A friendly label printed in the console header.
    """
    # Build an autonomous ReAct agent with access to our tool.
    agent = create_react_agent(llm_instance, [investigate_tool])

    # The prompt we send to every model — kept identical for a fair comparison.
    prompt = {
        "messages": [
            HumanMessage(
                content=(
                    "Investigate ORDER_9921 for potential fraud and "
                    "tell me if it is safe or unsafe."
                )
            )
        ]
    }

    print(f"\n{'=' * 60}")
    print(f"  MODEL: {model_name}")
    print(f"{'=' * 60}\n")

    # Stream the agent's execution step-by-step.
    # Each chunk contains the messages produced by one node in the graph.
    for step in agent.stream(prompt, stream_mode="values"):
        for message in step["messages"]:
            # pretty_print() shows role, content, and any tool calls
            message.pretty_print()

    print(f"\n{'-' * 60}")
    print(f"  END OF {model_name}")
    print(f"{'-' * 60}\n")


# ── Main block ───────────────────────────────────────────────────────

if __name__ == "__main__":

    # --- Branch 1: Closed-source (GLM-4 via OpenAI-compatible endpoint) ---
    glm_llm = ChatOpenAI(
        api_key=os.environ.get("GLM_API_KEY"),
        base_url="https://open.bigmodel.cn/api/paas/v4",
        model="glm-4.7-flash",
    )
    execute_test(glm_llm, "GLM-4.7-Flash (Closed-Source)")

    # --- Branch 2: Open-source (Llama 3.3 70B via Groq) ---
    groq_llm = ChatGroq(
        api_key=os.environ.get("GROQ_API_KEY"),
        model="llama-3.3-70b-versatile",
    )
    execute_test(groq_llm, "Llama-3.3-70B-Versatile (Open-Source via Groq)")
