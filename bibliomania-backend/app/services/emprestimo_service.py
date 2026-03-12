from datetime import timedelta
from typing import Optional

from django.core.exceptions import ObjectDoesNotExist
from django.utils import timezone

from app.emprestimo.models import Emprestimo
from app.leitor.models import Leitor
from app.livro.models import Livro

PRAZO_DIAS = 14
MAX_RENOVACOES = 2


class EmprestimoService:
    """Service implementing the IEmprestimo interface for loan management."""

    @staticmethod
    def validar_leitor(id_leitor: int) -> Leitor:
        """Validate that the reader exists and is active."""
        try:
            leitor = Leitor.objects.get(id=id_leitor)
        except ObjectDoesNotExist:
            raise ValueError("Leitor não encontrado")
        if not leitor.ativo:
            raise ValueError("Leitor está inativo")
        return leitor

    @staticmethod
    def validar_prazo(id_emprestimo: int) -> dict:
        """Check the loan deadline status."""
        try:
            emprestimo = Emprestimo.objects.get(id=id_emprestimo)
        except ObjectDoesNotExist:
            raise ValueError("Empréstimo não encontrado")
        agora = timezone.now()
        atrasado = agora > emprestimo.data_limite
        dias_restantes = (emprestimo.data_limite - agora).days if not atrasado else 0
        return {
            "id": emprestimo.id,
            "atrasado": atrasado,
            "dias_restantes": dias_restantes,
            "data_limite": emprestimo.data_limite.isoformat(),
        }

    @staticmethod
    def registrar_emprestimo(id_leitor: int, id_livro: int) -> Emprestimo:
        """Register a new loan."""
        # Validate reader
        EmprestimoService.validar_leitor(id_leitor)

        # Validate book
        try:
            livro = Livro.objects.get(id=id_livro)
        except ObjectDoesNotExist:
            raise ValueError("Livro não encontrado")

        if livro.estoque <= 0:
            raise ValueError("Livro sem estoque disponível")

        # Check if reader already has an active loan for this book
        emprestimo_existente = Emprestimo.objects.filter(
            leitor_id=id_leitor,
            livro_id=id_livro,
            status=Emprestimo.Status.ATIVO,
        ).exists()
        if emprestimo_existente:
            raise ValueError("Leitor já possui empréstimo ativo deste livro")

        agora = timezone.now()
        emprestimo = Emprestimo.objects.create(
            leitor_id=id_leitor,
            livro_id=id_livro,
            data_limite=agora + timedelta(days=PRAZO_DIAS),
            status=Emprestimo.Status.ATIVO,
        )

        # Decrease stock
        livro.estoque -= 1
        livro.save()

        return emprestimo

    @staticmethod
    def registrar_devolucao(id_emprestimo: int) -> Emprestimo:
        """Register a book return."""
        try:
            emprestimo = Emprestimo.objects.select_related("livro").get(id=id_emprestimo)
        except ObjectDoesNotExist:
            raise ValueError("Empréstimo não encontrado")

        if emprestimo.status == Emprestimo.Status.DEVOLVIDO:
            raise ValueError("Empréstimo já foi devolvido")

        emprestimo.status = Emprestimo.Status.DEVOLVIDO
        emprestimo.data_devolucao = timezone.now()
        emprestimo.save()

        # Increase stock
        emprestimo.livro.estoque += 1
        emprestimo.livro.save()

        return emprestimo

    @staticmethod
    def renovar_emprestimo(id_emprestimo: int) -> Emprestimo:
        """Renew a loan for another period."""
        try:
            emprestimo = Emprestimo.objects.get(id=id_emprestimo)
        except ObjectDoesNotExist:
            raise ValueError("Empréstimo não encontrado")

        if emprestimo.status == Emprestimo.Status.DEVOLVIDO:
            raise ValueError("Empréstimo já foi devolvido")

        if emprestimo.renovacoes >= MAX_RENOVACOES:
            raise ValueError(f"Número máximo de renovações ({MAX_RENOVACOES}) atingido")

        emprestimo.data_limite = timezone.now() + timedelta(days=PRAZO_DIAS)
        emprestimo.renovacoes += 1
        emprestimo.status = Emprestimo.Status.ATIVO
        emprestimo.save()

        return emprestimo

    @staticmethod
    def visualizar_emprestimos_ativos(id_leitor: int | None = None) -> list[Emprestimo]:
        """List active loans, optionally filtered by reader."""
        qs = Emprestimo.objects.select_related("leitor", "livro").filter(
            status=Emprestimo.Status.ATIVO
        )
        if id_leitor is not None:
            qs = qs.filter(leitor_id=id_leitor)
        return list(qs)

    @staticmethod
    def listar_emprestimos() -> list[Emprestimo]:
        """List all loans."""
        return list(Emprestimo.objects.select_related("leitor", "livro").all())

    @staticmethod
    def buscar_emprestimo(id_emprestimo: int) -> Optional[Emprestimo]:
        """Get a single loan by ID."""
        try:
            return Emprestimo.objects.select_related("leitor", "livro").get(id=id_emprestimo)
        except ObjectDoesNotExist:
            return None
