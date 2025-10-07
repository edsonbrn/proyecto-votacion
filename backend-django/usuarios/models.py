from django.db import models
import bcrypt
import json

class Usuario(models.Model):
    SEXO_CHOICES = [
        ('M', 'Masculino'),
        ('F', 'Femenino'),
    ]
    
    ESTADO_CIVIL_CHOICES = [
        ('soltero', 'Soltero'),
        ('casado', 'Casado'),
        ('divorciado', 'Divorciado'),
        ('viudo', 'Viudo'),
    ]
    
    nombres = models.CharField(max_length=100)
    apellidos = models.CharField(max_length=100)
    dni = models.CharField(max_length=20, unique=True)
    codigo_verificador = models.CharField(max_length=10, blank=True, null=True)
    grupo_votacion = models.CharField(max_length=50, blank=True, null=True)
    fecha_nacimiento = models.DateField()
    sexo = models.CharField(max_length=1, choices=SEXO_CHOICES)
    estado_civil = models.CharField(max_length=20, choices=ESTADO_CIVIL_CHOICES)
    email = models.EmailField(unique=True)
    password = models.CharField(max_length=255)
    rostro_vector = models.JSONField(blank=True, null=True)  # CAMBIÉ A JSONField
    created_at = models.DateTimeField(auto_now_add=True)

    ha_votado = models.BooleanField(default=False)
    verificado = models.BooleanField(default=False)
    habilitado_para_votar = models.BooleanField(default=True)
    
    def set_password(self, raw_password):
        salt = bcrypt.gensalt()
        self.password = bcrypt.hashpw(raw_password.encode(), salt).decode()
    
    def check_password(self, raw_password):
        return bcrypt.checkpw(raw_password.encode(), self.password.encode())
    
    def set_face_descriptor(self, descriptor_list):
        self.rostro_vector = descriptor_list  # Ya no necesitas json.dumps
    
    def get_face_descriptor(self):
        return self.rostro_vector  # Ya no necesitas json.loads
    
    def __str__(self):
        return f"{self.nombres} {self.apellidos}"
    

from django.db import models
import bcrypt
import json
from django.core.exceptions import ValidationError

class Eleccion(models.Model):
    nombre = models.CharField(max_length=200)
    descripcion = models.TextField()
    fecha_inicio = models.DateTimeField()
    fecha_fin = models.DateTimeField()
    activa = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return self.nombre

class Candidato(models.Model):
    eleccion = models.ForeignKey(Eleccion, on_delete=models.CASCADE)
    nombres = models.CharField(max_length=100)
    apellidos = models.CharField(max_length=100)
    partido = models.CharField(max_length=100, blank=True, null=True)
    foto = models.ImageField(upload_to='candidatos/', blank=True, null=True)
    propuesta = models.TextField(blank=True, null=True)
    activo = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"{self.nombres} {self.apellidos}"

class Voto(models.Model):
    usuario = models.ForeignKey(Usuario, on_delete=models.CASCADE)
    candidato = models.ForeignKey(Candidato, on_delete=models.CASCADE)
    eleccion = models.ForeignKey(Eleccion, on_delete=models.CASCADE)
    fecha_voto = models.DateTimeField(auto_now_add=True)
    ip_address = models.GenericIPAddressField(blank=True, null=True)
    codigo_verificacion = models.CharField(max_length=50, unique=True)
    
    class Meta:
        unique_together = ['usuario', 'eleccion']  # Un usuario vota una vez por elección
    
    def __str__(self):
        return f"Voto de {self.usuario.dni} para {self.candidato}"

class Auditoria(models.Model):
    accion = models.CharField(max_length=200)
    usuario = models.ForeignKey(Usuario, on_delete=models.SET_NULL, null=True, blank=True)
    fecha = models.DateTimeField(auto_now_add=True)
    ip_address = models.GenericIPAddressField()
    detalles = models.TextField(blank=True, null=True)
    
    def __str__(self):
        return f"{self.accion} - {self.fecha}"