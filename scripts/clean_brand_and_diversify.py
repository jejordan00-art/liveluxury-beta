# -*- coding: utf-8 -*-
"""
Script para unificar la identidad propia de LiveLuxury, eliminar menciones de Chaturbate
en comentarios, encabezados y textos visibles, y diversificar los perfiles de modelos.
"""

def clean_files(file_path):
    print(f"Limpiando y diversificando {file_path}...")
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    # Reemplazos de encabezados y comentarios
    replacements = [
        ("<!-- BARRA SUPERIOR: ESTRUCTURA CHATURBATE + PALETA DARK LUXURY (#101018/#211A35) -->",
         "<!-- BARRA SUPERIOR: CABECERA PRINCIPAL LIVELUXURY SUITE (#0b0819/#16102a) -->"),

        ('<!-- 2.A VISTA CHATURBATE "INICIO" (/): CUADRÍCULA DENSA DE CÁMARAS EN VIVO     -->',
         '<!-- 2.A VISTA "EN VIVO" (/live/): CUADRÍCULA DE TRANSMISIONES LIVELUXURY       -->'),

        ('<!-- Cuadrícula Principal de Miniaturas en Vivo (4 Columnas Densas Estilo Chaturbate) -->',
         '<!-- Cuadrícula Principal de Transmisiones en Vivo (Directorio Global LiveLuxury) -->'),

        ('<!-- 2.B VISTA CHATURBATE "DESCUBRIR" (/discover/): CARRUSELES TEMÁTICOS        -->',
         '<!-- 2.B VISTA "EXPLORAR" (/discover/): COLECCIONES TEMÁTICAS LIVELUXURY        -->'),

        ('🔍 Descubrir Cámaras por Colecciones (Chaturbate Discover)',
         '🔍 Explorar Creadores por Colecciones Temáticas'),

        ('<!-- 2.C VISTA CHATURBATE "ETIQUETAS" (/tags/): DIRECTORIO CON CONTEO DE SALAS  -->',
         '<!-- 2.C VISTA "TENDENCIAS & TAGS" (/tags/): DIRECTORIO GLOBAL LIVELUXURY       -->'),

        ('🏷️ Directorio Oficial de Etiquetas en Vivo (Chaturbate /tags/)',
         '🏷️ Tendencias & Categorías Populares en Vivo'),

        ('<!-- 2.D VISTA CHATURBATE "SHOWS PRIVADOS" (/spy-on-cams/): ESPIAR PRIVADOS     -->',
         '<!-- 2.D VISTA "SALAS PRIVADAS VIP" (/vip-rooms/): SHOWS EXCLUSIVOS LIVELUXURY  -->'),

        ('🕵️ Cámaras en Show Privado Ahora Mismo (Chaturbate Spy on Cams)',
         '🔒 Salas Privadas VIP en Transmisión Exclusiva'),

        ('<!-- 2.E VISTA CHATURBATE "SIGUIENDO (1/15)" (/followed-cams/): ONLINE & OFFLINE -->',
         '<!-- 2.E VISTA "SIGUIENDO": CREADORES FAVORITOS (ONLINE & OFFLINE)             -->'),

        ('// 1. Manejador de pestañas principales auténticas estilo Chaturbate:',
         '// 1. Manejador de pestañas de navegación principal LiveLuxury:'),

        ('// Sub-filtros avanzados estilo Chaturbate: Todas, Nuevas, HD, Lovense, Con Apps, Maduras, En Concurso',
         '// Sub-filtros avanzados LiveLuxury: Todas, Nuevas, HD, Lovense, Con Apps, Maduras, En Concurso'),

        ('// Buscador en vivo dentro del directorio /tags/ de Chaturbate',
         '// Buscador en vivo dentro del directorio /tags/ de LiveLuxury'),

        ('<!-- Cam 8: mariana_duarte -->\n        <article data-followed="false" data-tags="español colombia 4k conversación barranquilla chicas" class="model-card-item genre-chicas priv-solo priv-password bg-[#191328] border border-[#2b2146] rounded-xl overflow-hidden hover:border-[#EC4899] transition cursor-pointer shadow-lg group" onclick="openChaturbateRoom(\'Mariana Duarte\', \'mariana_duarte\', \'Barranquilla, Atlántico\', true, 395)">\n          <div class="relative aspect-video bg-[#101018] flex items-center justify-center overflow-hidden">\n            <span class="absolute top-2 left-2 bg-emerald-600 text-white text-[9px] font-black px-2 py-0.5 rounded uppercase z-10">4K 60FPS</span>\n            <div class="text-5xl group-hover:scale-110 transition duration-300">🦋</div>\n            <div class="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-2 flex justify-between items-end text-[10px] text-zinc-200 font-mono">\n              <span>24 ♀ 🇨🇴</span>\n              <span>1.1 hrs • 👥 395</span>\n            </div>\n          </div>\n          <div class="p-3 space-y-1">\n            <div class="flex justify-between items-center">\n              <strong class="text-sm text-[#EC4899] group-hover:underline font-bold">mariana_duarte</strong>\n              <span class="text-[10px] text-emerald-400 font-bold">● EN VIVO</span>\n            </div>\n            <p class="text-[11px] text-zinc-300 line-clamp-2 leading-snug">\n              Tarde costeña en 4K, pide tu canción favorita 🎵 <span class="text-purple-300">#barranquilla #4k #conversación #español</span>\n            </p>\n          </div>\n        </article>',
         '<!-- Cam 8: elena_london -->\n        <article data-followed="false" data-tags="inglés europa reino_unido london 4k 60fps conversación chicas" class="model-card-item genre-chicas priv-solo priv-password bg-[#191328] border border-[#2b2146] rounded-xl overflow-hidden hover:border-[#EC4899] transition cursor-pointer shadow-lg group" onclick="openChaturbateRoom(\'Elena Vance\', \'elena_london\', \'Londres, Reino Unido\', true, 650)">\n          <div class="relative aspect-video bg-[#101018] flex items-center justify-center overflow-hidden">\n            <span class="absolute top-2 left-2 bg-emerald-600 text-white text-[9px] font-black px-2 py-0.5 rounded uppercase z-10">4K 60FPS</span>\n            <div class="text-5xl group-hover:scale-110 transition duration-300">🇬🇧</div>\n            <div class="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-2 flex justify-between items-end text-[10px] text-zinc-200 font-mono">\n              <span>24 ♀ 🇬🇧</span>\n              <span>1.5 hrs • 👥 650</span>\n            </div>\n          </div>\n          <div class="p-3 space-y-1">\n            <div class="flex justify-between items-center">\n              <strong class="text-sm text-[#EC4899] group-hover:underline font-bold">elena_london</strong>\n              <span class="text-[10px] text-emerald-400 font-bold">● EN VIVO</span>\n            </div>\n            <p class="text-[11px] text-zinc-300 line-clamp-2 leading-snug">\n              Cozy London evening stream in 4K • Acoustic guitar & chat ☕ <span class="text-purple-300">#london #uk #4k #english</span>\n            </p>\n          </div>\n        </article>')
    ]

    for target, replacement in replacements:
        if target in content:
            content = content.replace(target, replacement)
            print(f"✓ Reemplazado: {target[:40]}...")
        else:
            print(f"! No encontrado: {target[:40]}...")

    # Asegurar compatibilidad window.openLiveRoom = openChaturbateRoom
    if 'window.openLiveRoom = openChaturbateRoom;' not in content:
        content = content.replace(
            "function openChaturbateRoom(displayName, handle, city, isLive, viewersCount) {",
            "function openChaturbateRoom(displayName, handle, city, isLive, viewersCount) {\n      // Alias global para compatibilidad LiveLuxury\n      window.openLiveRoom = openChaturbateRoom;"
        )
        print("✓ Añadido alias window.openLiveRoom")

    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(content)
    print(f"✓ Guardado: {file_path}")

if __name__ == '__main__':
    clean_files('index.html')
    clean_files('platform_showcase.html')
