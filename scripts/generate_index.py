"""Generate complete MediLink index.html"""
from pathlib import Path

BODY = r'''
  <motion id="emergency-modal" class="fixed inset-0 z-[90] items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
'''.replace('<motion', '<' + 'div').replace('motion>', 'div>')

# Build via explicit lines to avoid tag typos
lines = []
