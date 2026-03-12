from django.db import models


class Emprestimo(models.Model):
    class Status(models.TextChoices):
        ATIVO = "ativo", "Ativo"
        DEVOLVIDO = "devolvido", "Devolvido"
        ATRASADO = "atrasado", "Atrasado"
        RENOVADO = "renovado", "Renovado"

    leitor = models.ForeignKey(
        "leitor.Leitor",
        on_delete=models.CASCADE,
        related_name="emprestimos",
    )
    livro = models.ForeignKey(
        "livro.Livro",
        on_delete=models.CASCADE,
        related_name="emprestimos",
    )
    data_emprestimo = models.DateTimeField(auto_now_add=True)
    data_devolucao = models.DateTimeField(null=True, blank=True)
    data_limite = models.DateTimeField()
    renovacoes = models.PositiveIntegerField(default=0)
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.ATIVO,
    )

    class Meta:
        db_table = "emprestimo"
        ordering = ["-data_emprestimo"]

    def __str__(self):
        return f"Empréstimo #{self.id} - {self.leitor} -> {self.livro}"
