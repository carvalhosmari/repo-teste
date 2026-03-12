from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.livro.models import Livro

router = APIRouter(prefix="/api/livros", tags=["Livros"])


class LivroResponse(BaseModel):
    id: int
    titulo: str
    autor: str
    isbn: str
    editora: str
    ano_publicacao: str
    estoque: int


@router.get("/", response_model=list[LivroResponse])
def listar_livros():
    """List all books."""
    livros = list(Livro.objects.all())
    return [
        LivroResponse(
            id=l.id,
            titulo=l.titulo,
            autor=l.autor,
            isbn=l.isbn,
            editora=l.editora,
            ano_publicacao=l.ano_publicacao,
            estoque=l.estoque,
        )
        for l in livros
    ]
