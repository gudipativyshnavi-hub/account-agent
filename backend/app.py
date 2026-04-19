from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import json
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="AP Agent API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── In-memory store (replace with DB in production) ──────────────────────────
invoices_db: List[dict] = []
vendors_db: List[dict] = [
    {"id": "V001", "name": "Acme Corp",      "payment_terms": "Net 30", "category": "Supplies"},
    {"id": "V002", "name": "TechParts Ltd",  "payment_terms": "Net 15", "category": "Hardware"},
    {"id": "V003", "name": "Office Depot",   "payment_terms": "Net 45", "category": "Office"},
]
exceptions_db: List[dict] = []

# ── Models ────────────────────────────────────────────────────────────────────
class Invoice(BaseModel):
    vendor_id: str
    invoice_number: str
    amount: float
    due_date: str
    description: str
    status: Optional[str] = "pending"

class ApprovalAction(BaseModel):
    invoice_id: str
    action: str          # "approve" | "reject" | "escalate"
    comment: Optional[str] = ""

class AgentQuery(BaseModel):
    query: str
    context: Optional[dict] = {}

# ── AP Agent logic ────────────────────────────────────────────────────────────
def ap_agent_process(query: str, context: dict) -> dict:
    """
    Core AP Agent: handles vendor patterns, discrepancies, approval workflows.
    Uses rule-based logic + optional LLM enrichment.
    """
    q = query.lower()

    # Vendor pattern recognition
    if "vendor" in q or "payment terms" in q:
        vendor_summary = [
            {"vendor": v["name"], "terms": v["payment_terms"], "category": v["category"]}
            for v in vendors_db
        ]
        return {
            "type": "vendor_patterns",
            "message": "Here are the known vendor patterns and payment terms.",
            "data": vendor_summary
        }

    # Invoice discrepancy detection
    if "discrepan" in q or "mismatch" in q or "exception" in q:
        flagged = [inv for inv in invoices_db if inv.get("status") == "discrepancy"]
        return {
            "type": "discrepancies",
            "message": f"Found {len(flagged)} invoice(s) with discrepancies.",
            "data": flagged
        }

    # Approval workflow
    if "approv" in q or "pending" in q:
        pending = [inv for inv in invoices_db if inv.get("status") == "pending"]
        return {
            "type": "approval_queue",
            "message": f"{len(pending)} invoice(s) awaiting approval.",
            "data": pending
        }

    # Past exceptions / resolutions
    if "past" in q or "resolution" in q or "histor" in q:
        return {
            "type": "exception_history",
            "message": "Past exceptions and resolutions.",
            "data": exceptions_db
        }

    # Summary / dashboard
    if "summar" in q or "dashboard" in q or "overview" in q:
        return {
            "type": "summary",
            "message": "AP Dashboard summary.",
            "data": {
                "total_invoices": len(invoices_db),
                "pending": len([i for i in invoices_db if i["status"] == "pending"]),
                "approved": len([i for i in invoices_db if i["status"] == "approved"]),
                "discrepancies": len([i for i in invoices_db if i["status"] == "discrepancy"]),
                "total_vendors": len(vendors_db),
            }
        }

    return {
        "type": "general",
        "message": "AP Agent ready. Ask about vendors, invoices, discrepancies, or approvals.",
        "data": {}
    }


def detect_discrepancy(invoice: dict) -> bool:
    """Flag invoice if amount seems unusual for vendor category."""
    vendor = next((v for v in vendors_db if v["id"] == invoice["vendor_id"]), None)
    if not vendor:
        return True  # Unknown vendor → flag
    # Simple rule: flag if amount > 10000 for Office category
    if vendor["category"] == "Office" and invoice["amount"] > 10000:
        return True
    return False


# ── Routes ────────────────────────────────────────────────────────────────────
@app.get("/")
def root():
    return {"status": "AP Agent API running"}


@app.get("/vendors")
def get_vendors():
    return vendors_db


@app.get("/invoices")
def get_invoices():
    return invoices_db


@app.post("/invoices")
def create_invoice(invoice: Invoice):
    inv_dict = invoice.model_dump()
    inv_dict["id"] = f"INV{len(invoices_db) + 1:04d}"

    # Auto-detect discrepancy
    if detect_discrepancy(inv_dict):
        inv_dict["status"] = "discrepancy"
        exceptions_db.append({
            "invoice_id": inv_dict["id"],
            "reason": "Auto-flagged: unusual amount or unknown vendor",
            "resolution": None
        })
    
    invoices_db.append(inv_dict)
    return {"message": "Invoice created", "invoice": inv_dict}


@app.post("/invoices/approve")
def approve_invoice(action: ApprovalAction):
    invoice = next((i for i in invoices_db if i["id"] == action.invoice_id), None)
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found")

    invoice["status"] = action.action  # approve / reject / escalate
    invoice["comment"] = action.comment

    # Log resolution if it was a discrepancy
    exc = next((e for e in exceptions_db if e["invoice_id"] == action.invoice_id), None)
    if exc:
        exc["resolution"] = f"{action.action}: {action.comment}"

    return {"message": f"Invoice {action.invoice_id} {action.action}d", "invoice": invoice}


@app.post("/agent/query")
def agent_query(body: AgentQuery):
    result = ap_agent_process(body.query, body.context)
    return result


@app.get("/exceptions")
def get_exceptions():
    return exceptions_db
