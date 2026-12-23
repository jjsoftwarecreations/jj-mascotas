"""Usa JJ Mascotas en un emulador como una persona: carga el ejemplo, sigue una emergencia con su cronómetro, deja sonar
una alarma con el teléfono bloqueado, reinicia y comprueba que nada quede legible en el disco.

Uso: python3 android/probar.py build/JJ_Mascotas.apk [carpeta para las capturas]
"""

import re
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'nucleo/android-pruebas'))
from telefono import NAVEGADOR_MINIMO, Telefono

t = Telefono('com.jjsoftwarecreations.mascotas', sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else 'capturas')
t.instalar('POST_NOTIFICATIONS', 'CAMERA')
t.hora('2026-12-22 19:12:00')
t.abrir()
if t.navegador < NAVEGADOR_MINIMO:
    t.espera('Falta una actualización')
    t.foto('navegador-antiguo')
    print(f'Android {t.version} con WebView {t.navegador}: avisa que hay que actualizarlo.')
    sys.exit()

# ---- el ejemplo
t.toca('Verla con datos de ejemplo')
t.espera('Hoy, martes 22', segundos=90)
t.espera('Antibiótico, 2,5 ml')
time.sleep(3)
t.foto('hoy')
t.comprueba(t.alarmas() > 0, 'No quedó ninguna alarma puesta')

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
t.tecla('BACK')
t.tecla('BACK')

# ---- una alarma de verdad, con el teléfono bloqueado
t.cerrar_de_golpe()
t.abrir()
t.espera('Hoy, martes 22')
t.poner_pin()
t.hora('2026-12-22 19:59:35')
t.abrir()
t.espera('Hoy, martes 22')
t.apagar_pantalla()
time.sleep(32)
t.comprueba(t.bloqueado(), 'El teléfono no quedó bloqueado')
t.espera('Luna, 2,5 ml', segundos=30)
t.espera('La última de 14')
t.foto('alarma-bloqueado')
t.comprueba('AvisoActivity' in t.arriba(), f'La alarma no ocupa la pantalla: {t.arriba()}')
t.toca('^Dada$')
time.sleep(2)
t.desbloquear()
t.abrir()
t.espera('Dada a las 20:0')
t.foto('dada')

# ---- cerrado, apagado y sin nada legible
t.cerrar_de_golpe()
t.reiniciar()
t.encender_pantalla()
t.comprueba(t.alarmas() > 0, 'Después de reiniciar, y antes de desbloquear, no quedó ninguna alarma')
t.desbloquear()
t.abrir()
t.espera('Luna', segundos=90)
t.espera('Dada a las 20:0')
crudo = t.raiz(f'cat /data/data/{t.paquete}/files/cofre/abierta/datos.json | tr -cd "[:alnum:]" | head -c 400000')
if len(crudo) > 200:
    t.comprueba('Luna' not in crudo and 'Antibi' not in crudo, 'Los datos se leen en el disco')
    print('En el disco no se lee nada.')
t.tecla('BACK')
time.sleep(2)
t.comprueba(t.paquete not in t.arriba(), 'Atrás no salió de la app')
t.foto('fin')
print(f'Android {t.version} con WebView {t.navegador}: del botón rojo al primer paso, {tardo:.0f} s contando la lectura de la pantalla. La alarma sonó bloqueado y todo sigue después de reiniciar.')
