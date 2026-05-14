from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import logging
import asyncio
from brain.orchestrator import neuro_brain
from langchain_core.messages import HumanMessage

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="NeuroOps Brain API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "NeuroOps Brain is Online"}

@app.websocket("/ws/reasoning")
async def websocket_reasoning(websocket: WebSocket):
    await websocket.accept()
    logger.info("WebSocket connection established")
    
    try:
        while True:
            # Receive request from frontend
            data = await websocket.receive_json()
            user_input = data.get("text", "")
            
            if not user_input:
                continue

            # Initial state
            initial_state = {
                "messages": [HumanMessage(content=user_input)],
                "context": {},
                "active_agent": "supervisor"
            }

            # Stream LangGraph events
            async for event in neuro_brain.astream_events(initial_state, version="v1"):
                kind = event["event"]
                
                # We can track specific events like node start/end
                if kind == "on_chain_start":
                    if event["name"] == "LangGraph":
                        await websocket.send_json({"type": "status", "content": "Brain activated..."})
                
                elif kind == "on_chat_model_stream":
                    # This would be for token-by-token streaming if enabled
                    content = event["data"]["chunk"].content
                    if content:
                        await websocket.send_json({"type": "token", "content": content})

                elif kind == "on_chain_end":
                    # When a node finishes
                    node_name = event.get("metadata", {}).get("langgraph_node", "")
                    if node_name:
                        await websocket.send_json({"type": "step_complete", "node": node_name})

            # Final output is handled by the graph completion
            # In a real app, we'd grab the final message from the state
            final_state = await neuro_brain.ainvoke(initial_state)
            final_msg = final_state["messages"][-1].content
            
            await websocket.send_json({
                "type": "final_response", 
                "content": final_msg,
                "agent": final_state.get("active_agent", "unknown")
            })

    except WebSocketDisconnect:
        logger.info("WebSocket disconnected")
    except Exception as e:
        logger.error(f"Error in websocket: {str(e)}")
        await websocket.send_json({"type": "error", "content": str(e)})

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
