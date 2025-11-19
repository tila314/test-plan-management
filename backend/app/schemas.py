from pydantic import BaseModel
from typing import List, Optional


#Test step schemas
class TestStepBase(BaseModel):
    step_description: str


class TestStepCreate(TestStepBase):
    pass


class TestStep(TestStepBase):
    id: int
    test_plan_id: int

    class Config:
        from_attributes = True


#Test plan schemas
class TestPlanBase(BaseModel):
    title: str
    description: str


class TestPlanCreate(TestPlanBase):
    pass


class TestPlanUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None


class TestPlan(TestPlanBase):
    id: int
    test_steps: List[TestStep] = []

    class Config:
        from_attributes = True


#AI service schemas
class TestStepSuggestionRequest(BaseModel):
    document: str


class TestStepSuggestionResponse(BaseModel):
    suggestions: List[str]


class GeneratedTestPlan(BaseModel):
    title: str
    description: str
    test_steps: List[str]


class PDFUploadResponse(BaseModel):
    test_plans: List[GeneratedTestPlan]

