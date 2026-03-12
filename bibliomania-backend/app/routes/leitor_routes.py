from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, EmailStr

from app.services.leitor_service import LeitorService

router = APIRouter(prefix="/api/leitores", tags=["Leitores"])


class LeitorCreate(BaseModel):
    nome: str
    email: EmailStr
    telefone: str = ""
    endereco: str = ""


class LeitorUpdate(BaseModel):
    nome: str | None = None
    email: EmailStr | None = None
    telefone: str | None = None
    endereco: str | None = None
    ativo: bool | None = None


class LeitorResponse(BaseModel):
    id: int
    nome: str
    email: str
    telefone: str
    endereco: str
    data_cadastro: str
    ativo: bool


@router.post("/", response_model=LeitorResponse, status_code=201)
def cadastrar_leitor(dados: LeitorCreate):
    """Register a new reader."""
    try:
        leitor = LeitorService.cadastrar_leitor(dados.model_dump())
        return LeitorResponse(
            id=leitor.id,
            nome=leitor.nome,
            email=leitor.email,
            telefone=leitor.telefone,
            endereco=leitor.endereco,
            data_cadastro=leitor.data_cadastro.isoformat(),
            ativo=leitor.ativo,
        )
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.put("/{id_leitor}", response_model=LeitorResponse)
def atualizar_leitor(id_leitor: int, dados: LeitorUpdate):
    """Update an existing reader."""
    dados_dict = {k: v for k, v in dados.model_dump().items() if v is not None}
    if not dados_dict:
        raise HTTPException(status_code=400, detail="Nenhum dado para atualizar")
    leitor = LeitorService.atualizar_leitor(id_leitor, dados_dict)
    if not leitor:
        raise HTTPException(status_code=404, detail="Leitor não encontrado")
    return LeitorResponse(
        id=leitor.id,
        nome=leitor.nome,
        email=leitor.email,
        telefone=leitor.telefone,
        endereco=leitor.endereco,
        data_cadastro=leitor.data_cadastro.isoformat(),
        ativo=leitor.ativo,
    )


@router.get("/", response_model=list[LeitorResponse])
def listar_leitores():
    """List all readers."""
    leitores = LeitorService.listar_leitores()
    return [
        LeitorResponse(
            id=l.id,
            nome=l.nome,
            email=l.email,
            telefone=l.telefone,
            endereco=l.endereco,
            data_cadastro=l.data_cadastro.isoformat(),
            ativo=l.ativo,
        )
        for l in leitores
    ]


@router.get("/{id_leitor}", response_model=LeitorResponse)
def buscar_leitor(id_leitor: int):
    """Get a single reader."""
    leitor = LeitorService.buscar_leitor(id_leitor)
    if not leitor:
        raise HTTPException(status_code=404, detail="Leitor não encontrado")
    return LeitorResponse(
        id=leitor.id,
        nome=leitor.nome,
        email=leitor.email,
        telefone=leitor.telefone,
        endereco=leitor.endereco,
        data_cadastro=leitor.data_cadastro.isoformat(),
        ativo=leitor.ativo,
    )


@router.get("/{id_leitor}/historico")
def acessar_historico_leitor(id_leitor: int):
    """Access reader loan history."""
    historico = LeitorService.acessar_historico_leitor(id_leitor)
    if not historico:
        raise HTTPException(status_code=404, detail="Leitor não encontrado")
    return historico
