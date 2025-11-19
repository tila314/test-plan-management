from fastapi import FastAPI, Depends, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db, Base, engine
from app import models, schemas
from app.ai_service import suggest_test_steps, generate_test_plans_from_document
from app.pdf_service import extract_text_from_pdf, extract_text_from_markdown


Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Test Plan Management API",
    description="API for managing test plans and generating AI-powered test steps",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/api/test-plans", response_model=schemas.TestPlan)
def create_test_plan(test_plan: schemas.TestPlanCreate, db: Session = Depends(get_db)):
    db_test_plan = models.TestPlan(**test_plan.dict())
    db.add(db_test_plan)
    db.commit()
    db.refresh(db_test_plan)
    return db_test_plan


@app.get("/api/test-plans", response_model=List[schemas.TestPlan])
def get_test_plans(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    test_plans = db.query(models.TestPlan).offset(skip).limit(limit).all()
    return test_plans


@app.get("/api/test-plans/{test_plan_id}", response_model=schemas.TestPlan)
def get_test_plan(test_plan_id: int, db: Session = Depends(get_db)):
    test_plan = db.query(models.TestPlan).filter(models.TestPlan.id == test_plan_id).first()
    if not test_plan:
        raise HTTPException(status_code=404, detail="Test plan not found")
    return test_plan


@app.put("/api/test-plans/{test_plan_id}", response_model=schemas.TestPlan)
def update_test_plan(test_plan_id: int, test_plan: schemas.TestPlanUpdate, db: Session = Depends(get_db)):
    db_test_plan = db.query(models.TestPlan).filter(models.TestPlan.id == test_plan_id).first()
    if not db_test_plan:
        raise HTTPException(status_code=404, detail="Test plan not found")
    
    update_data = test_plan.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_test_plan, field, value)
    
    db.commit()
    db.refresh(db_test_plan)
    return db_test_plan


@app.delete("/api/test-plans/{test_plan_id}")
def delete_test_plan(test_plan_id: int, db: Session = Depends(get_db)):
    db_test_plan = db.query(models.TestPlan).filter(models.TestPlan.id == test_plan_id).first()
    if not db_test_plan:
        raise HTTPException(status_code=404, detail="Test plan not found")
    
    db.delete(db_test_plan)
    db.commit()
    return {"message": "Test plan deleted successfully"}

@app.post("/api/test-plans/{test_plan_id}/test-steps", response_model=schemas.TestStep)
def create_test_step(test_plan_id: int, test_step: schemas.TestStepCreate, db: Session = Depends(get_db)):
    test_plan = db.query(models.TestPlan).filter(models.TestPlan.id == test_plan_id).first()
    if not test_plan:
        raise HTTPException(status_code=404, detail="Test plan not found")
    
    db_test_step = models.TestStep(**test_step.dict(), test_plan_id=test_plan_id)
    db.add(db_test_step)
    db.commit()
    db.refresh(db_test_step)
    return db_test_step


@app.put("/api/test-steps/{test_step_id}", response_model=schemas.TestStep)
def update_test_step(test_step_id: int, test_step: schemas.TestStepCreate, db: Session = Depends(get_db)):
    db_test_step = db.query(models.TestStep).filter(models.TestStep.id == test_step_id).first()
    if not db_test_step:
        raise HTTPException(status_code=404, detail="Test step not found")
    
    db_test_step.step_description = test_step.step_description
    db.commit()
    db.refresh(db_test_step)
    return db_test_step


@app.delete("/api/test-steps/{test_step_id}")
def delete_test_step(test_step_id: int, db: Session = Depends(get_db)):
    db_test_step = db.query(models.TestStep).filter(models.TestStep.id == test_step_id).first()
    if not db_test_step:
        raise HTTPException(status_code=404, detail="Test step not found")
    
    db.delete(db_test_step)
    db.commit()
    return {"message": "Test step deleted successfully"}

@app.post("/api/suggest-test-steps", response_model=schemas.TestStepSuggestionResponse)
def suggest_test_steps_endpoint(request: schemas.TestStepSuggestionRequest):
    suggestions = suggest_test_steps(request.document)
    return schemas.TestStepSuggestionResponse(suggestions=suggestions)


@app.post("/api/upload-document", response_model=schemas.PDFUploadResponse)
async def upload_document(file: UploadFile = File(...)):
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file provided")
    
    filename_lower = file.filename.lower()
    is_pdf = filename_lower.endswith('.pdf')
    is_md = filename_lower.endswith('.md') or filename_lower.endswith('.markdown')
    
    if not (is_pdf or is_md):
        raise HTTPException(status_code=400, detail="File must be a PDF or Markdown (.md) file")
    
    try:
        contents = await file.read()
        
      
        if is_pdf:
            document_text = extract_text_from_pdf(contents)
            file_type = "PDF"
        else:
            document_text = extract_text_from_markdown(contents)
            file_type = "Markdown"
        
        # Validate extracted text
        if not document_text or len(document_text.strip()) < 50:
            raise HTTPException(status_code=400, detail=f"{file_type} file appears to be empty or could not extract text")
        
        
        generated_plans = generate_test_plans_from_document(document_text)
        
      
        result_plans = []
        for plan in generated_plans:
            if isinstance(plan, dict) and "title" in plan and "description" in plan:
                result_plans.append(schemas.GeneratedTestPlan(
                    title=plan.get("title", "Untitled Test Plan"),
                    description=plan.get("description", ""),
                    test_steps=plan.get("test_steps", [])
                ))
        
        if not result_plans:
            raise HTTPException(status_code=500, detail=f"Failed to generate test plans from {file_type} file")
        
        return schemas.PDFUploadResponse(test_plans=result_plans)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing file: {str(e)}")

