from django.db import models


class Livro(models.Model):
    titulo = models.CharField(max_length=500)
    autor = models.CharField(max_length=500, blank=True, default="")
    isbn = models.CharField(max_length=20, unique=True)
    editora = models.CharField(max_length=300, blank=True, default="")
    ano_publicacao = models.CharField(max_length=10, blank=True, default="")
    descricao = models.TextField(blank=True, default="")
    capa_url = models.URLField(max_length=500, blank=True, default="")
    estoque = models.PositiveIntegerField(default=1)
    data_cadastro = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "livro"
        ordering = ["titulo"]

    def __str__(self):
        return f"{self.titulo} ({self.isbn})"
