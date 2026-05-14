import os
from typing import Optional
from langchain_anthropic import ChatAnthropic
from langchain_openai import ChatOpenAI
from langchain_community.chat_models import ChatOllama
from dotenv import load_dotenv

load_dotenv()

class ProviderFactory:
    @staticmethod
    def get_llm(provider_name: Optional[str] = None, model_name: Optional[str] = None):
        provider = provider_name or os.getenv("LLM_PROVIDER", "openai").lower()
        
        if provider == "openai":
            return ChatOpenAI(
                model=model_name or os.getenv("OPENAI_MODEL", "gpt-4o"),
                api_key=os.getenv("OPENAI_API_KEY")
            )
        elif provider == "anthropic":
            return ChatAnthropic(
                model=model_name or os.getenv("ANTHROPIC_MODEL", "claude-3-5-sonnet-20240620"),
                api_key=os.getenv("ANTHROPIC_API_KEY")
            )
        elif provider == "ollama":
            return ChatOllama(
                model=model_name or os.getenv("OLLAMA_MODEL", "llama3"),
                base_url=os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
            )
        else:
            raise ValueError(f"Unsupported provider: {provider}")

# Example usage singleton
llm_factory = ProviderFactory()
