import { useState, useEffect, useCallback, useRef } from 'react';

export type ReasoningEvent = {
  type: 'status' | 'token' | 'step_complete' | 'final_response' | 'error';
  content?: string;
  node?: string;
  agent?: string;
};

export function useNeuroBrain() {
  const [messages, setMessages] = useState<ReasoningEvent[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const socketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    // Connect to the backend
    const socket = new WebSocket('ws://localhost:8000/ws/reasoning');
    socketRef.current = socket;

    socket.onmessage = (event) => {
      const data: ReasoningEvent = JSON.parse(event.data);
      
      setMessages((prev) => [...prev, data]);
      
      if (data.type === 'final_response') {
        setIsProcessing(false);
      }
    };

    socket.onopen = () => console.log('Connected to NeuroOps Brain');
    socket.onclose = () => console.log('Disconnected from NeuroOps Brain');

    return () => {
      socket.close();
    };
  }, []);

  const sendQuery = useCallback((text: string) => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      setMessages([]); // Clear previous stream
      setIsProcessing(true);
      socketRef.current.send(JSON.stringify({ text }));
    }
  }, []);

  return { messages, isProcessing, sendQuery };
}
