from sqlalchemy import Column, Integer, String, Text
from database import Base

class ComplaintRecord(Base):
    __tablename__ = "complaints_v2"

    id = Column(Integer, primary_key=True, index=True)
    complaintSource = Column(String(100))
    customerName = Column(String(255))
    
    productName = Column(String(255))
    productStrength = Column(String(100)) # New
    batchNumber = Column(String(100))
    manufacturingDate = Column(String(100)) # New
    expiryDate = Column(String(100))
    quantityAffected = Column(String(100))
    
    complaintType = Column(String(100)) # New
    complaintDate = Column(String(100)) # New
    complaintDescription = Column(Text) # New
    
    severity = Column(String(50))
    priority = Column(String(50))
    riskAssessment = Column(Text)
    suggestedCAPA = Column(Text)