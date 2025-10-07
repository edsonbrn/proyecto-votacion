from django.urls import path, include
from . import views

urlpatterns = [

    # Autenticación
    path('api/register/', views.registrar_usuario, name='register'),
    path('api/login/', views.login_usuario, name='login'),
    path('api/login/face/', views.login_facial, name='login-face'),
    
    # Votación
    path('api/elecciones/', views.elecciones_activas, name='elecciones-activas'),
    path('api/elecciones/<int:eleccion_id>/candidatos/', views.candidatos_por_eleccion, name='candidatos-eleccion'),
    path('api/votar/', views.registrar_voto, name='registrar-voto'),
    path('api/resultados/<int:eleccion_id>/', views.resultados_eleccion, name='resultados-eleccion'),
    path('api/verificar-voto/<int:usuario_id>/<int:eleccion_id>/', views.verificar_estado_voto, name='verificar-voto'),
]