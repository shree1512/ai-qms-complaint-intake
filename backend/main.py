import os
from fastapi import FastAPI, Depends, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from dotenv import load_dotenv
import PyPDF2

from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from langgraph.graph import StateGraph, END
from typing import TypedDict

import models
from database import engine, get_db

# Load environment variables
load_dotenv()

# Initialize Database
models.Base.metadata.create_all(bind=engine)

app = FastAPI()

# Enable CORS for React
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Groq LLM
llm = ChatGroq(
    groq_api_key=os.getenv("GROQ_API_KEY"),
    model_name="openai/gpt-oss-20b",
    temperature=0
)

# ---Pydantic SCHEMAS ---
class ComplaintExtraction(BaseModel):
    customerName: str = Field(description="Name of the customer, clinic, or hospital")
    complaintSource: str = Field(description="Where the complaint came from (e.g., Email, Portal, Phone)")
    productName: str = Field(description="Name of the pharmaceutical product")
    productStrength: str = Field(description="Strength or grade of the product (e.g., 500mg, 2%)")
    batchNumber: str = Field(description="Batch or Lot number of the product")
    manufacturingDate: str = Field(description="Date the product was manufactured")
    expiryDate: str = Field(description="Expiration date of the product")
    quantityAffected: str = Field(description="How much product was affected or returned")
    complaintType: str = Field(description="Category of the complaint")
    complaintDate: str = Field(description="Date the complaint was reported")
    complaintDescription: str = Field(description="A comprehensive description of the reported issue")
    severity: str = Field(description="Classify severity as Low, Medium, High, or Critical")
    priority: str = Field(description="Suggested priority: Routine, Urgent, or Immediate")
    riskAssessment: str = Field(description="A brief 1-2 sentence AI assessment of the potential risks.")
    suggestedCAPA: str = Field(description="Suggested immediate next steps or CAPA.")

class ExtractRequest(BaseModel):
    raw_text: str
    current_data: dict | None = None

class DuplicateCheckRequest(BaseModel):
    customerName: str
    productName: str
    batchNumber: str

# --- LANGGRAPH SETUP ---
class AgentState(TypedDict):
    raw_text: str
    current_data: dict | None
    extracted_data: dict | None

def extract_information_node(state: AgentState):
    structured_llm = llm.with_structured_output(ComplaintExtraction)
    
    system_msg = (
        "You are an expert AI Assistant for a Pharmaceutical Quality Management System (QMS). "
        "Extract the complaint details into the exact JSON schema provided. "
        "If any specific field is missing from the text, output 'Not Provided' for that field."
    )
    
    # Original, crash-proof way: Just combine the text!
    human_msg = state["raw_text"]
    if state.get("current_data"):
        human_msg = f"Current Form Data:\n{str(state['current_data'])}\n\nUser Update Request:\n{state['raw_text']}\n\nPlease update the relevant fields based on the user request."
    
    prompt = ChatPromptTemplate.from_messages([
        ("system", system_msg),
        ("human", "{text}")
    ])
    
    chain = prompt | structured_llm
    result = chain.invoke({"text": human_msg})
    
    return {"extracted_data": result.dict()}

workflow = StateGraph(AgentState)
workflow.add_node("extract", extract_information_node)
workflow.set_entry_point("extract")
workflow.add_edge("extract", END)
qms_agent = workflow.compile()


# --- API ENDPOINTS ---
@app.post("/api/extract")
def extract_complaint(request: ExtractRequest):
    initial_state = {
        "raw_text": request.raw_text,
        "current_data": request.current_data,
        "extracted_data": None
    }
    result = qms_agent.invoke(initial_state)
    return result["extracted_data"]

@app.post("/api/upload")
async def upload_file(file: UploadFile = File(...)):
    content = ""
    if file.filename.endswith('.pdf'):
        pdf_reader = PyPDF2.PdfReader(file.file)
        for page in pdf_reader.pages:
            content += page.extract_text() + "\n"
    else:
        content = (await file.read()).decode("utf-8")
        
    initial_state = {"raw_text": content, "current_data": None, "extracted_data": None}
    result = qms_agent.invoke(initial_state)
    return result["extracted_data"]

@app.post("/api/check-duplicate")
def check_duplicate(req: DuplicateCheckRequest, db: Session = Depends(get_db)):
    if not req.batchNumber or req.batchNumber == "Not Provided":
        return {"isDuplicate": False}
        
    safe_customer = req.customerName.strip()
    safe_batch = req.batchNumber.strip()
    safe_product = req.productName.strip()

    existing = db.query(models.ComplaintRecord).filter(
        models.ComplaintRecord.customerName.ilike(f"{safe_customer}"),
        models.ComplaintRecord.productName.ilike(f"{safe_product}"),
        models.ComplaintRecord.batchNumber.ilike(f"{safe_batch}")
    ).first()
    
    if existing:
        return {"isDuplicate": True, "existingId": existing.id}
    return {"isDuplicate": False}

@app.post("/api/save")
def save_complaint(complaint: ComplaintExtraction, db: Session = Depends(get_db)):
    db_complaint = models.ComplaintRecord(
        customerName=complaint.customerName,
        complaintSource=complaint.complaintSource,
        productName=complaint.productName,
        productStrength=complaint.productStrength,
        batchNumber=complaint.batchNumber,
        manufacturingDate=complaint.manufacturingDate,
        expiryDate=complaint.expiryDate,
        quantityAffected=complaint.quantityAffected,
        complaintType=complaint.complaintType,
        complaintDate=complaint.complaintDate,
        complaintDescription=complaint.complaintDescription,
        severity=complaint.severity,
        priority=complaint.priority,
        riskAssessment=complaint.riskAssessment,
        suggestedCAPA=complaint.suggestedCAPA
    )
    
    db.add(db_complaint)
    db.commit()
    db.refresh(db_complaint)
    
    return {"status": "success", "message": "Complaint saved to Neon PostgreSQL!", "id": db_complaint.id}