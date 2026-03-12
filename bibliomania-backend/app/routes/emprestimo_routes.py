from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.services.emprestimo_service import EmprestimoService

router = APIRouter(prefix="/api/emprestimos", tags=["Empréstimos"])


class EmprestimoCreate(BaseModel):
    id_leitor: int
    id_livro: int


class EmprestimoResponse(BaseModel):
    id: int
    leitor_id: int
    leitor_nome: str
    livro_id: int
    livro_titulo: str
    data_emprestimo: str
    data_devolucao: str | None
    data_limite: str
    renovacoes: int
    status: str


def _to_response(e) -> EmprestimoResponse:
    return EmprestimoResponse(
        id=e.id,
        leitor_id=e.leitor_id,
        leitor_nome=e.leitor.nome,
        livro_id=e.livro_id,
        livro_titulo=e.livro.titulo,
        data_emprestimo=e.data_emprestimo.isoformat(),
        data_devolucao=e.data_devolucao.isoformat() if e.data_devolucao else None,
        data_limite=e.data_limite.isoformat(),
        renovacoes=e.renovacoes,
        status=e.status,
    )


@router.post("/", response_model=EmprestimoResponse, status_code=201)
def registrar_emprestimo(dados: EmprestimoCreate):
    """Register a new loan."""
    try:
        emprestimo = EmprestimoService.registrar_emprestimo(dados.id_leitor, dados.id_livro)
        # Reload with related objects
        from app.emprestimo.models import Emprestimo
        emprestimo = Emprestimo.objects.select_related("leitor", "livro").get(id=emprestimo.id)
        return _to_response(emprestimo)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/{id_emprestimo}/devolucao", response_model=EmprestimoResponse)
def registrar_devolucao(id_emprestimo: int):
    """Register a book return."""
    try:
        emprestimo = EmprestimoService.registrar_devolucao(id_emprestimo)
        from app.emprestimo.models import Emprestimo
        emprestimo = Emprestimo.objects.select_related("leitor", "livro").get(id=emprestimo.id)
        return _to_response(emprestimo)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/{id_emprestimo}/renovacao", response_model=EmprestimoResponse)
def renovar_emprestimo(id_emprestimo: int):
    """Renew a loan."""
    try:
        emprestimo = EmprestimoService.renovar_emprestimo(id_emprestimo)
        from app.emprestimo.models import Emprestimo
        emprestimo = Emprestimo.objects.select_related("leitor", "livro").get(id=emprestimo.id)
        return _to_response(emprestimo)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/", response_model=list[EmprestimoResponse])
def listar_emprestimos(id_leitor: int | None = None, ativos: bool = False):
    """List loans, optionally filtered by reader or active status."""
    if ativos:
        emprestimos = EmprestimoService.visualizar_emprestimos_ativos(id_leitor)
    elif id_leitor is not None:
        from app.emprestimo.models import Emprestimo
        emprestimos = list(
            Emprestimo.objects.select_related("leitor", "livro")
            .filter(leitor_id=id_leitor)
            .all()
        )
    else:
        emprestimos = EmprestimoService.listar_emprestimos()
    return [_to_response(e) for e in emprestimos]


@router.get("/{id_emprestimo}", response_model=EmprestimoResponse)
def buscar_emprestimo(id_emprestimo: int):
    """Get a single loan."""
    emprestimo = EmprestimoService.buscar_emprestimo(id_emprestimo)
    if not emprestimo:
        raise HTTPException(status_code=404, detail="Empréstimo não encontrado")
    return _to_response(emprestimo)


@router.get("/{id_emprestimo}/prazo")
def validar_prazo(id_emprestimo: int):
    """Check loan deadline status."""
    try:
        return EmprestimoService.validar_prazo(id_emprestimo)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
