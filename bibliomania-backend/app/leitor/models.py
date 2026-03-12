from django.db import models


class Leitor(models.Model):
    nome = models.CharField(max_length=200)
    email = models.EmailField(unique=True)
    telefone = models.CharField(max_length=20, blank=True, default="")
    endereco = models.TextField(blank=True, default="")
    data_cadastro = models.DateTimeField(auto_now_add=True)
    ativo = models.BooleanField(default=True)

    class Meta:
        db_table = "leitor"
        ordering = ["nome"]

    def __str__(self):
        return self.nome
