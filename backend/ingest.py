import os
import nbformat
from langchain_community.document_loaders import NotebookLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_chroma import Chroma
from langchain_community.embeddings import SentenceTransformerEmbeddings

# Configuration
DATA_PATH = "../data/02.00-Introduction-to-NumPy.ipynb"
DB_PATH = "./chroma_db"

def ingest_data():
    print(f"Loading notebook from {DATA_PATH}...")
    
    # Load the notebook
    # We can use LangChain's NotebookLoader or manually parse with nbformat
    # Using NotebookLoader for convenience
    loader = NotebookLoader(
        DATA_PATH,
        include_outputs=False,
        max_output_length=0,
        remove_newline=True,
    )
    docs = loader.load()
    
    print(f"Loaded {len(docs)} cells/documents.")

    # Split text if necessary (cells might be large)
    text_splitter = RecursiveCharacterTextSplitter(chunk_size=1000, chunk_overlap=200)
    splits = text_splitter.split_documents(docs)
    
    print(f"Split into {len(splits)} chunks.")

    # Create embeddings and store in Chroma
    print("Creating embeddings and storing in ChromaDB...")
    embedding_function = SentenceTransformerEmbeddings(model_name="all-MiniLM-L6-v2")
    
    vectorstore = Chroma.from_documents(
        documents=splits,
        embedding=embedding_function,
        persist_directory=DB_PATH
    )
    
    print("Ingestion complete!")

if __name__ == "__main__":
    ingest_data()
