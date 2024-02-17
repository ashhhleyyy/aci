#!/usr/bin/env python3

from pydantic import BaseModel, Field

class CodeSubmission(BaseModel):
    code: str = Field(pattern=r'[0-9]{6}')
    success: bool
