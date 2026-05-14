import os
from langchain_community.vectorstores import Chroma
from langchain_openai import OpenAIEmbeddings
from langchain_community.embeddings import OllamaEmbeddings
from dotenv import load_dotenv

load_dotenv()

class KnowledgeBase:
    def __init__(self, collection_name="neuro_docs"):
        provider = os.getenv("LLM_PROVIDER", "openai").lower()
        
        if provider == "openai":
            self.embeddings = OpenAIEmbeddings(api_key=os.getenv("OPENAI_API_KEY"))
        else:
            # Fallback to local Ollama embeddings
            self.embeddings = OllamaEmbeddings(
                model=os.getenv("OLLAMA_EMBED_MODEL", "nomic-embed-text"),
                base_url=os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
            )
            
        self.persist_directory = "./chroma_db"
        self.vector_db = Chroma(
            collection_name=collection_name,
            embedding_function=self.embeddings,
            persist_directory=self.persist_directory
        )

    def add_documents(self, texts: list, metadatas: list = None):
        self.vector_db.add_texts(texts=texts, metadatas=metadatas)
        # In newer versions of Chroma, persistence is automatic or handled on exit

    def query(self, text: str, k=3):
        results = self.vector_db.similarity_search(text, k=k)
        return "\n\n".join([doc.page_content for doc in results])

# Singleton
neuro_kb = KnowledgeBase()
