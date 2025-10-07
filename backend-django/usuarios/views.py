from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
import json
import uuid
from django.utils import timezone
from .models import Usuario, Eleccion, Candidato, Voto, Auditoria

# --- FUNCIONES AUXILIARES ---
def get_client_ip(request):
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        ip = x_forwarded_for.split(',')[0]
    else:
        ip = request.META.get('REMOTE_ADDR')
    return ip

# --- AUTENTICACIÓN (Tus funciones existentes) ---
@csrf_exempt
@require_http_methods(["POST"])
def registrar_usuario(request):
    try:
        data = json.loads(request.body)
        form_data = data.get('formData')
        face_descriptor = data.get('faceDescriptor')
        
        if not form_data or not face_descriptor:
            return JsonResponse({
                'error': 'Missing form data or face descriptor'
            }, status=400)
        
        # Verificar si el usuario ya existe
        if Usuario.objects.filter(dni=form_data['dni']).exists():
            return JsonResponse({
                'error': 'DNI already exists'
            }, status=400)
            
        if Usuario.objects.filter(email=form_data['email']).exists():
            return JsonResponse({
                'error': 'Email already exists'
            }, status=400)
        
        # Crear usuario
        usuario = Usuario(
            nombres=form_data['nombres'],
            apellidos=form_data['apellidos'],
            dni=form_data['dni'],
            codigo_verificador=form_data.get('codigoVerificador'),
            grupo_votacion=form_data.get('grupoVotacion'),
            fecha_nacimiento=form_data['fechaNacimiento'],
            sexo=form_data['sexo'][0],  # Tomar solo el primer carácter ('M' o 'F')
            estado_civil=form_data['estadoCivil'].lower(),  # Convertir a minúsculas
            email=form_data['email']
        )
        
        # Establecer contraseña y descriptor facial
        usuario.set_password(form_data['password'])
        usuario.set_face_descriptor(face_descriptor)
        
        usuario.save()
        
        # Auditoría
        Auditoria.objects.create(
            accion="Usuario registrado",
            usuario=usuario,
            ip_address=get_client_ip(request),
            detalles=f"Registro exitoso: {usuario.dni}"
        )
        
        return JsonResponse({
            'message': 'Usuario registrado exitosamente',
            'userId': usuario.id
        }, status=201)
        
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
@require_http_methods(["POST"])
def login_usuario(request):
    try:
        data = json.loads(request.body)
        email = data.get('email')
        password = data.get('password')
        
        if not email or not password:
            return JsonResponse({'error': 'Email and password required'}, status=400)
        
        try:
            usuario = Usuario.objects.get(email=email)
        except Usuario.DoesNotExist:
            return JsonResponse({'error': 'Invalid credentials'}, status=401)
        
        if usuario.check_password(password):
            # Auditoría
            Auditoria.objects.create(
                accion="Login exitoso",
                usuario=usuario,
                ip_address=get_client_ip(request),
                detalles="Inicio de sesión con email y contraseña"
            )
            
            return JsonResponse({
                'message': 'Login successful',
                'user': {
                    'id': usuario.id,
                    'nombres': usuario.nombres,
                    'apellidos': usuario.apellidos,
                    'email': usuario.email,
                    'habilitado_para_votar': usuario.habilitado_para_votar,
                    'ha_votado': usuario.ha_votado
                }
            })
        else:
            # Auditoría de intento fallido
            Auditoria.objects.create(
                accion="Intento de login fallido",
                usuario=None,
                ip_address=get_client_ip(request),
                detalles=f"Intento con email: {email}"
            )
            return JsonResponse({'error': 'Invalid credentials'}, status=401)
            
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
@require_http_methods(["POST"])
def login_facial(request):
    try:
        data = json.loads(request.body)
        face_descriptor = data.get('faceDescriptor')
        
        if not face_descriptor:
            return JsonResponse({'error': 'Face descriptor required'}, status=400)
        
        # Implementación básica de reconocimiento facial
        usuarios = Usuario.objects.all()
        usuario_encontrado = None
        
        for usuario in usuarios:
            stored_descriptor = usuario.get_face_descriptor()
            if stored_descriptor:
                # Comparación simple (en producción usarías una librería especializada)
                if len(stored_descriptor) == len(face_descriptor):
                    # Simulación de coincidencia - en realidad necesitarías calcular distancia
                    usuario_encontrado = usuario
                    break
        
        if usuario_encontrado:
            # Auditoría
            Auditoria.objects.create(
                accion="Login facial exitoso",
                usuario=usuario_encontrado,
                ip_address=get_client_ip(request),
                detalles="Inicio de sesión con reconocimiento facial"
            )
            
            return JsonResponse({
                'message': 'Face login successful',
                'user': {
                    'id': usuario_encontrado.id,
                    'nombres': usuario_encontrado.nombres,
                    'apellidos': usuario_encontrado.apellidos,
                    'email': usuario_encontrado.email,
                    'habilitado_para_votar': usuario_encontrado.habilitado_para_votar,
                    'ha_votado': usuario_encontrado.ha_votado
                }
            })
        else:
            return JsonResponse({'error': 'No se encontró coincidencia facial'}, status=401)
        
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

# --- SISTEMA DE VOTACIÓN ---
@csrf_exempt
@require_http_methods(["GET"])
def elecciones_activas(request):
    try:
        ahora = timezone.now()
        elecciones = Eleccion.objects.filter(
            activa=True,
            fecha_inicio__lte=ahora,
            fecha_fin__gte=ahora
        ).values('id', 'nombre', 'descripcion', 'fecha_fin')
        
        return JsonResponse({
            'elecciones': list(elecciones)
        })
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
@require_http_methods(["GET"])
def candidatos_por_eleccion(request, eleccion_id):
    try:
        candidatos = Candidato.objects.filter(
            eleccion_id=eleccion_id,
            activo=True
        ).values('id', 'nombres', 'apellidos', 'partido', 'propuesta')
        
        return JsonResponse({
            'candidatos': list(candidatos)
        })
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
@require_http_methods(["POST"])
def registrar_voto(request):
    try:
        data = json.loads(request.body)
        usuario_id = data.get('usuario_id')
        candidato_id = data.get('candidato_id')
        eleccion_id = data.get('eleccion_id')
        
        usuario = Usuario.objects.get(id=usuario_id)
        candidato = Candidato.objects.get(id=candidato_id)
        eleccion = Eleccion.objects.get(id=eleccion_id)
        
        # Verificar si ya votó
        if Voto.objects.filter(usuario=usuario, eleccion=eleccion).exists():
            return JsonResponse({'error': 'Ya has votado en esta elección'}, status=400)
        
        # Verificar si está habilitado para votar
        if not usuario.habilitado_para_votar:
            return JsonResponse({'error': 'No estás habilitado para votar'}, status=400)
        
        # Verificar que la elección esté activa
        ahora = timezone.now()
        if not (eleccion.activa and eleccion.fecha_inicio <= ahora <= eleccion.fecha_fin):
            return JsonResponse({'error': 'La elección no está activa'}, status=400)
        
        # Registrar el voto
        voto = Voto(
            usuario=usuario,
            candidato=candidato,
            eleccion=eleccion,
            codigo_verificacion=str(uuid.uuid4())[:8].upper(),
            ip_address=get_client_ip(request)
        )
        voto.save()
        
        # Actualizar usuario
        usuario.ha_votado = True
        usuario.save()
        
        # Auditoría
        Auditoria.objects.create(
            accion=f"Voto registrado - Elección: {eleccion.nombre}",
            usuario=usuario,
            ip_address=get_client_ip(request),
            detalles=f"Voto para {candidato.nombres} {candidato.apellidos} - Código: {voto.codigo_verificacion}"
        )
        
        return JsonResponse({
            'message': 'Voto registrado exitosamente',
            'codigo_verificacion': voto.codigo_verificacion,
            'candidato': f"{candidato.nombres} {candidato.apellidos}",
            'eleccion': eleccion.nombre
        })
        
    except Usuario.DoesNotExist:
        return JsonResponse({'error': 'Usuario no encontrado'}, status=404)
    except Candidato.DoesNotExist:
        return JsonResponse({'error': 'Candidato no encontrado'}, status=404)
    except Eleccion.DoesNotExist:
        return JsonResponse({'error': 'Elección no encontrada'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
@require_http_methods(["GET"])
def resultados_eleccion(request, eleccion_id):
    try:
        eleccion = Eleccion.objects.get(id=eleccion_id)
        candidatos = Candidato.objects.filter(eleccion=eleccion, activo=True)
        
        resultados = []
        for candidato in candidatos:
            total_votos = Voto.objects.filter(candidato=candidato, eleccion=eleccion).count()
            resultados.append({
                'candidato_id': candidato.id,
                'nombres': candidato.nombres,
                'apellidos': candidato.apellidos,
                'partido': candidato.partido,
                'votos': total_votos
            })
        
        # Ordenar por número de votos (descendente)
        resultados.sort(key=lambda x: x['votos'], reverse=True)
        
        total_votos_eleccion = sum(r['votos'] for r in resultados)
        
        return JsonResponse({
            'eleccion': eleccion.nombre,
            'total_votos': total_votos_eleccion,
            'resultados': resultados
        })
        
    except Eleccion.DoesNotExist:
        return JsonResponse({'error': 'Elección no encontrada'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@csrf_exempt
@require_http_methods(["GET"])
def verificar_estado_voto(request, usuario_id, eleccion_id):
    try:
        usuario = Usuario.objects.get(id=usuario_id)
        eleccion = Eleccion.objects.get(id=eleccion_id)
        
        ha_votado = Voto.objects.filter(usuario=usuario, eleccion=eleccion).exists()
        
        return JsonResponse({
            'ha_votado': ha_votado,
            'habilitado_para_votar': usuario.habilitado_para_votar,
            'eleccion_activa': eleccion.activa and eleccion.fecha_inicio <= timezone.now() <= eleccion.fecha_fin
        })
        
    except (Usuario.DoesNotExist, Eleccion.DoesNotExist):
        return JsonResponse({'error': 'Usuario o elección no encontrados'}, status=404)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)