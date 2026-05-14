from typing import TypedDict, Annotated, List, Union, Literal
from langgraph.graph import StateGraph, END
from langchain_core.messages import BaseMessage, HumanMessage, AIMessage, SystemMessage
from .providers import llm_factory
from .knowledge import neuro_kb
import operator
import json

class AgentState(TypedDict):
    messages: Annotated[List[BaseMessage], operator.add]
    next_step: str
    context: dict
    active_agent: str

def supervisor_node(state: AgentState):
    """
    Decides which specialist agent should handle the request.
    """
    llm = llm_factory.get_llm()
    messages = state["messages"]
    
    system_prompt = (
        "You are the NeuroOps Supervisor. Based on the user's request, decide which agent to call: "
        "'code_review' for source code analysis, "
        "'log_intel' for analyzing system logs or anomalies, "
        "or 'threat_intel' for researching specific CVEs or external threats. "
        "Respond with JUST the name of the agent."
    )
    
    # We use a simple call here. In a more complex setup, we'd use function calling/tools.
    response = llm.invoke([SystemMessage(content=system_prompt)] + messages)
    agent_name = response.content.lower().strip()
    
    # Validation
    if agent_name not in ["code_review", "log_intel", "threat_intel"]:
        agent_name = "reasoning" # Fallback
        
    return {"active_agent": agent_name, "next_step": agent_name}

def code_review_node(state: AgentState):
    llm = llm_factory.get_llm()
    prompt = "You are the Code Review Agent. Analyze the provided code for security anti-patterns and vulnerabilities."
    response = llm.invoke([SystemMessage(content=prompt)] + state["messages"])
    return {"messages": [AIMessage(content=f"CODE_REVIEW_AGENT: {response.content}")]}

def log_intel_node(state: AgentState):
    llm = llm_factory.get_llm()
    prompt = "You are the Log Intelligence Agent. Analyze these logs for anomalies and root causes."
    response = llm.invoke([SystemMessage(content=prompt)] + state["messages"])
    return {"messages": [AIMessage(content=f"LOG_INTEL_AGENT: {response.content}")]}

def threat_intel_node(state: AgentState):
    llm = llm_factory.get_llm()
    query_text = state["messages"][-1].content
    
    # RAG: Search knowledge base for context
    knowledge_context = neuro_kb.query(query_text)
    
    prompt = (
        "You are the Threat Intelligence Agent. "
        "Correlate the data with known CVEs and threat actors. "
        "Use the following knowledge base context if relevant:\n\n"
        f"{knowledge_context}\n\n"
        "Provide a concise threat analysis."
    )
    
    response = llm.invoke([SystemMessage(content=prompt)] + state["messages"])
    return {"messages": [AIMessage(content=f"THREAT_INTEL_AGENT: {response.content}")]}

def reasoning_node(state: AgentState):
    llm = llm_factory.get_llm()
    response = llm.invoke(state["messages"])
    return {"messages": [response]}

def create_neuro_graph():
    workflow = StateGraph(AgentState)
    
    # Add nodes
    workflow.add_node("supervisor", supervisor_node)
    workflow.add_node("code_review", code_review_node)
    workflow.add_node("log_intel", log_intel_node)
    workflow.add_node("threat_intel", threat_intel_node)
    workflow.add_node("reasoning", reasoning_node)
    
    # Set entry point
    workflow.set_entry_point("supervisor")
    
    # Conditional Edges
    workflow.add_conditional_edges(
        "supervisor",
        lambda x: x["next_step"],
        {
            "code_review": "code_review",
            "log_intel": "log_intel",
            "threat_intel": "threat_intel",
            "reasoning": "reasoning"
        }
    )
    
    # Simple edges back to END
    workflow.add_edge("code_review", END)
    workflow.add_edge("log_intel", END)
    workflow.add_edge("threat_intel", END)
    workflow.add_edge("reasoning", END)
    
    return workflow.compile()

# Singleton for the app
neuro_brain = create_neuro_graph()
