from typing import Optional

from django.core.exceptions import ObjectDoesNotExist

from app.leitor.models import Leitor


class LeitorService:
    """Service implementing the ILeitor interface for reader management."""

    @staticmethod
    def cadastrar_leitor(dados_leitor: dict) -> Leitor:
        """Register a new reader."""
        leitor = Leitor.objects.create(**dados_leitor)
        return leitor

    @staticmethod
    def atualizar_leitor(id_leitor: int, dados_leitor: dict) -> Optional[Leitor]:
        """Update an existing reader."""
        try:
            leitor = Leitor.objects.get(id=id_leitor)
        except ObjectDoesNotExist:
            return None
        for key, value in dados_leitor.items():
            setattr(leitor, key, value)
        leitor.save()
        return leitor

    @staticmethod
    def listar_leitores() -> list[Leitor]:
        """List all readers."""
        return list(Leitor.objects.all())

    @staticmethod
    def acessar_historico_leitor(id_leitor: int) -> Optional[dict]:
        """Access reader history including loans."""
        try:
            leitor = Leitor.objects.get(id=id_leitor)
        except ObjectDoesNotExist:
            return None

        # Import here to avoid circular imports (Emprestimo will be added later)
        try:
            from app.models.emprestimo import Emprestimo
            emprestimos = list(
                Emprestimo.objects.filter(leitor_id=id_leitor).select_related("livro").order_by("-data_emprestimo")
            )
            emprestimos_data = [
                {
                    "id": e.id,
                    "livro_titulo": e.livro.titulo,
                    "data_emprestimo": e.data_emprestimo.isoformat(),
                    "data_devolucao": e.data_devolucao.isoformat() if e.data_devolucao else None,
                    "data_limite": e.data_limite.isoformat(),
                    "status": e.status,
                }
                for e in emprestimos
            ]
        except (ImportError, Exception):
            emprestimos_data = []

        return {
            "leitor": {
                "id": leitor.id,
                "nome": leitor.nome,
                "email": leitor.email,
                "telefone": leitor.telefone,
                "endereco": leitor.endereco,
                "data_cadastro": leitor.data_cadastro.isoformat(),
                "ativo": leitor.ativo,
            },
            "emprestimos": emprestimos_data,
        }

    @staticmethod
    def buscar_leitor(id_leitor: int) -> Optional[Leitor]:
        """Get a single reader by ID."""
        try:
            return Leitor.objects.get(id=id_leitor)
        except ObjectDoesNotExist:
            return None
