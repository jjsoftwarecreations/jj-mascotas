"""Usa JJ Mascotas en un emulador como una persona: carga el ejemplo, sigue una emergencia con su cronómetro, reinicia el
teléfono, deja sonar la alarma sin haberlo desbloqueado y comprueba que nada quede legible en el disco.

Uso: python3 android/probar.py build/JJ_Mascotas.apk [carpeta para las capturas]
"""

import re
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'nucleo/android-pruebas'))
from telefono import NAVEGADOR_MINIMO, Telefono, dia

t = Telefono('com.jjsoftwarecreations.mascotas', sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else 'capturas')
hoy, titulo = dia(2)  # pasado mañana: al reiniciar, el emulador vuelve a la hora real y la alarma tiene que seguir por delante
t.instalar('POST_NOTIFICATIONS', 'CAMERA')
t.hora(f'{hoy} 19:12:00')
t.abrir()
if t.navegador < NAVEGADOR_MINIMO:
    t.espera('Falta una actualización')
    t.foto('navegador-antiguo')
    print(f'Android {t.version} con WebView {t.navegador}: avisa que hay que actualizarlo.')
    sys.exit()

# ---- el ejemplo
t.toca('Verla con datos de ejemplo')
t.espera(titulo, segundos=120)
t.espera('Antibiótico, 2,5 ml')
time.sleep(3)
t.foto('hoy')
t.comprueba(t.suena_a() == f'{hoy} 20:00', f'La próxima alarma debía ser a las 20:00, y es {t.suena_a()}')

# ---- del botón rojo al primer paso
antes = time.monotonic()
t.toca('^Emergencia$')
t.toca('^Luna', '')
t.toca('mordieron')
t.espera('¿Sangra mucho')
tardo = time.monotonic() - antes
t.toca('^No$')
t.espera('Presiona con una gasa limpia')
reloj = lambda: next((int(m[1]) * 60 + int(m[2]) for x in t.textos() if (m := re.fullmatch(r'(\d):(\d\d)', x))), None)
uno = reloj()
time.sleep(4)
dos = reloj()
t.foto('emergencia')
t.comprueba(uno and dos and 0 < uno - dos < 30, f'El cronómetro no avanza: {uno} y luego {dos}')
t.toca('^Llamar$')
time.sleep(2)
if t.paquete in t.arriba():  # si hay más de un número, primero pregunta a cuál
    t.toca('Dra. Vera', '')
    time.sleep(2)
t.comprueba(re.search('dialer|contacts', t.arriba()), f'No se abrió el marcador: {t.arriba()}')
t.foto('marcador')

# ---- se reinicia, nadie lo desbloquea y la alarma suena igual
t.poner_pin()
t.reiniciar()
t.comprueba(t.bloqueado(), 'Después de reiniciar, el teléfono no quedó bloqueado')
t.hora(f'{hoy} 19:59:00')
t.comprueba(t.suena_a() == f'{hoy} 20:00', f'Después de reiniciar, y sin desbloquear, la alarma quedó en {t.suena_a()}')
t.apagar_pantalla()
t.espera('Luna, 2,5 ml', segundos=120)
t.espera('La última de 14')
t.foto('alarma-sin-desbloquear')
t.comprueba('AvisoActivity' in t.arriba(), f'La alarma no ocupa la pantalla: {t.arriba()}')
t.toca('^Dada$')
time.sleep(2)
t.comprueba(t.bloqueado(), 'Contestar la alarma desbloqueó el teléfono')
t.desbloquear()
t.abrir()
t.espera('Dada a las 20:0', segundos=120)
t.foto('dada')

# ---- cerrado y sin nada legible
t.cerrar_de_golpe()
t.abrir()
t.espera('Dada a las 20:0')
crudo = t.raiz(f'cat /data/data/{t.paquete}/files/cofre/abierta/datos.json | tr -cd "[:alnum:]" | head -c 400000')
if len(crudo) > 200:
    t.comprueba('Luna' not in crudo and 'Antibi' not in crudo, 'Los datos se leen en el disco')
    print('En el disco no se lee nada.')
t.tecla('BACK')
time.sleep(2)
t.comprueba(t.paquete not in t.arriba(), 'Atrás no salió de la app')
t.foto('fin')
print(f'Android {t.version} con WebView {t.navegador}: del botón rojo al primer paso, {tardo:.0f} s contando la lectura de la pantalla. La alarma sonó después de reiniciar, sin desbloquear, y la respuesta llegó a la app.')
