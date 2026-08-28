import re

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field, field_validator

from ..database import create_contact, delete_contact, list_contacts, update_contact

router = APIRouter(prefix="/contacts", tags=["Emergency contacts"])


class ContactPayload(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    role: str = Field(min_length=2, max_length=80)
    phone: str = Field(min_length=7, max_length=24)
    language: str = Field(default="Tamil + English", max_length=40)
    enabled: bool = True
    priority: int = Field(default=1, ge=1, le=20)

    @field_validator("name", "role", "language")
    @classmethod
    def clean_text(cls, value: str) -> str:
        return " ".join(value.split())

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, value: str) -> str:
        cleaned = " ".join(value.split())
        if not re.fullmatch(r"[+()\- 0-9]+", cleaned):
            raise ValueError("Phone may contain only numbers, spaces, +, -, and parentheses")
        if len(re.sub(r"\D", "", cleaned)) < 7:
            raise ValueError("Phone must contain at least 7 digits")
        return cleaned


@router.get("")
def get_contacts() -> dict:
    return {"contacts": list_contacts(), "deliveryMode": "simulation_only"}


@router.post("", status_code=201)
def add_contact(payload: ContactPayload) -> dict:
    return {"contact": create_contact(payload.model_dump())}


@router.put("/{contact_id}")
def edit_contact(contact_id: int, payload: ContactPayload) -> dict:
    contact = update_contact(contact_id, payload.model_dump())
    if contact is None:
        raise HTTPException(status_code=404, detail="Contact not found")
    return {"contact": contact}


@router.delete("/{contact_id}", status_code=204)
def remove_contact(contact_id: int) -> None:
    if not delete_contact(contact_id):
        raise HTTPException(status_code=404, detail="Contact not found")
