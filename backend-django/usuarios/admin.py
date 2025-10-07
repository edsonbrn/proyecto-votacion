from django.contrib import admin
from .models import Usuario, Eleccion, Candidato, Voto, Auditoria

@admin.register(Usuario)
class UsuarioAdmin(admin.ModelAdmin):
    list_display = ('dni', 'nombres', 'apellidos', 'email', 'habilitado_para_votar', 'ha_votado', 'created_at')
    search_fields = ('dni', 'nombres', 'apellidos', 'email')
    list_filter = ('sexo', 'estado_civil', 'habilitado_para_votar', 'ha_votado', 'created_at')
    actions = ['habilitar_para_votar', 'deshabilitar_para_votar']
    
    def habilitar_para_votar(self, request, queryset):
        queryset.update(habilitado_para_votar=True)
    habilitar_para_votar.short_description = "Habilitar para votar"
    
    def deshabilitar_para_votar(self, request, queryset):
        queryset.update(habilitado_para_votar=False)
    deshabilitar_para_votar.short_description = "Deshabilitar para votar"

@admin.register(Eleccion)
class EleccionAdmin(admin.ModelAdmin):
    list_display = ('nombre', 'fecha_inicio', 'fecha_fin', 'activa', 'created_at')
    list_filter = ('activa', 'fecha_inicio', 'fecha_fin')
    search_fields = ('nombre', 'descripcion')

@admin.register(Candidato)
class CandidatoAdmin(admin.ModelAdmin):
    list_display = ('nombres', 'apellidos', 'partido', 'eleccion', 'activo')
    list_filter = ('eleccion', 'partido', 'activo')
    search_fields = ('nombres', 'apellidos', 'partido')

@admin.register(Voto)
class VotoAdmin(admin.ModelAdmin):
    list_display = ('usuario', 'candidato', 'eleccion', 'fecha_voto')
    list_filter = ('eleccion', 'fecha_voto')
    search_fields = ('usuario__dni', 'usuario__nombres', 'candidato__nombres')
    readonly_fields = ('fecha_voto',)

@admin.register(Auditoria)
class AuditoriaAdmin(admin.ModelAdmin):
    list_display = ('accion', 'usuario', 'fecha', 'ip_address')
    list_filter = ('fecha', 'accion')
    search_fields = ('accion', 'usuario__dni')
    readonly_fields = ('fecha',)