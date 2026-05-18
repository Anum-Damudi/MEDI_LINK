from pathlib import Path

D = "d" + "iv"  # avoid autocomplete issues

def tag(name, attrs="", inner="", close=True):
    if close:
        return f"<{name}{attrs}>{inner}</{name}>"
    return f"<{name}{attrs}>{inner}"

head = Path("index.html").read_text(encoding="utf-8").split("<!-- PLACEHOLDER_BODY -->")[0]

body_parts = []

# Emergency modal
body_parts.append(f'''
  <{D} id="emergency-modal" class="fixed inset-0 z-[90] items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
    <{D} id="emergency-modal-content" class="glass rounded-2xl max-w-md w-full p-6 shadow-2xl">
      <{D} class="flex items-center gap-3 mb-4">
        <{D} class="w-12 h-12 rounded-full bg-medicoral-500 flex items-center justify-center animate-pulse-soft text-white text-xl font-bold">!</{D}>
        <{D}><h3 class="text-xl font-bold text-medicoral-600">Emergency Alert</h3><p class="text-sm text-slate-600">Immediate assistance</p></{D}>
      </{D}>
      <p class="text-slate-700 mb-4">Call the national emergency hotline or view 24/7 emergency hospitals.</p>
      <a href="tel:108" class="block w-full text-center py-3 bg-medicoral-600 text-white font-semibold rounded-xl mb-3 hover:scale-[1.02] transition">Call 108 — Ambulance</a>
      <button type="button" id="modal-show-emergency" class="block w-full py-3 bg-mediblue-600 text-white font-semibold rounded-xl mb-3">Show Emergency Hospitals</button>
      <button type="button" id="close-emergency-modal" class="w-full py-2 text-slate-600">Close</button>
    </{D}>
  </{D}>

  <button type="button" id="fab-emergency" class="fixed bottom-6 right-6 z-50 w-16 h-16 rounded-full bg-medicoral-600 text-white shadow-lg flex items-center justify-center hover:scale-110 transition animate-pulse-soft text-2xl">+</button>
''')

# Navbar
body_parts.append(f'''
  <nav id="navbar" class="fixed top-0 left-0 right-0 z-40">
    <{D} class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <{D} class="glass rounded-2xl mt-4 px-4 py-3 flex items-center justify-between">
        <a href="#hero" class="flex items-center gap-2"><{D} class="w-10 h-10 rounded-xl bg-mediblue-600 text-white font-bold flex items-center justify-center">M</{D}><span class="text-xl font-extrabold text-mediblue-700">MediLink</span></a>
        <{D} class="hidden md:flex gap-8 text-sm font-medium"><a href="#hero">Home</a><a href="#emergency">Emergency</a><a href="#hospitals">Hospitals</a><a href="#nearby">Nearby</a><a href="#filters">Filters</a></{D}>
        <button type="button" id="nav-cta" class="hidden sm:inline-flex px-5 py-2.5 bg-medicoral-600 text-white text-sm font-semibold rounded-xl">Get Help Now</button>
        <button type="button" id="mobile-menu-btn" class="md:hidden p-2">☰</button>
      </{D}>
      <{D} id="mobile-menu" class="hidden md:hidden glass rounded-2xl mt-2 p-4 flex flex-col gap-2">
        <a href="#hero" class="mobile-link">Home</a><a href="#emergency" class="mobile-link">Emergency</a><a href="#hospitals" class="mobile-link">Hospitals</a><a href="#nearby" class="mobile-link">Nearby</a><a href="#filters" class="mobile-link">Filters</a>
        <button type="button" id="mobile-cta" class="py-3 bg-medicoral-600 text-white rounded-xl">Get Help Now</button>
      </{D}>
    </{D}>
  </nav>
''')

# Hero
body_parts.append('''
  <section id="hero" class="hero-gradient min-h-screen flex items-center pt-28 pb-16 relative overflow-hidden">
    <div class="absolute top-20 left-10 w-72 h-72 bg-mediblue-300/30 rounded-full blur-3xl animate-float"></motion>
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 grid lg:grid-cols-2 gap-12 items-center">
      <div>
        <span data-aos="fade-right" class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/80 text-sm font-semibold mb-6"><span class="w-2 h-2 rounded-full bg-medicoral-500 animate-pulse"></span>24/7 Emergency Hospital Finder</span>
        <h1 data-aos="fade-up" class="text-5xl sm:text-7xl font-extrabold mb-6 bg-gradient-to-r from-mediblue-900 to-mediblue-500 bg-clip-text text-transparent">MediLink</h1>
        <p data-aos="fade-up" data-aos-delay="100" class="text-lg text-slate-600 mb-8 max-w-xl">Instantly discover nearby hospitals with emergency services, available beds, and specialist care when every second counts.</p>
        <div data-aos="zoom-in" class="flex flex-wrap gap-4">
          <a href="#hospitals" class="px-8 py-4 bg-mediblue-600 text-white font-semibold rounded-2xl shadow-lg hover:scale-105 transition">Find Hospitals</a>
          <button type="button" id="hero-emergency-btn" class="px-8 py-4 glass text-medicoral-600 font-semibold rounded-2xl border-2 border-medicoral-200 hover:scale-105 transition">Emergency Mode</button>
        </div>
      </div>
      <div data-aos="fade-left" class="hidden lg:block glass rounded-3xl p-8 shadow-2xl">
        <p class="font-bold text-lg mb-4">Live Hospital Network</p>
        <motion class="space-y-3">
          <div class="flex justify-between p-3 rounded-xl bg-mediblue-50"><span>Hospitals Listed</span><strong id="stat-count">—</strong></div>
          <div class="flex justify-between p-3 rounded-xl bg-red-50"><span>Emergency Ready</span><strong id="stat-emergency" class="text-medicoral-600">—</strong></div>
          <div class="flex justify-between p-3 rounded-xl bg-mediblue-50"><span>Avg. Rating</span><strong id="stat-rating">—</strong></div>
        </div>
      </div>
    </div>
  </section>
'''.replace('</motion>', '</' + D + '>').replace('<motion ', '<' + D + ' '))

# Search
body_parts.append('''
  <section class="max-w-3xl mx-auto px-4 -mt-8 relative z-20" data-aos="fade-up">
    <div class="glass rounded-2xl p-2 shadow-xl flex gap-2">
      <input type="search" id="search-input" placeholder="Search hospitals by name..." class="flex-1 px-4 py-3 bg-transparent outline-none" />
      <button type="button" id="search-btn" class="px-6 py-3 bg-mediblue-600 text-white font-semibold rounded-xl hover:scale-105 transition">Search</button>
    </div>
    <p id="api-status" class="text-center text-xs mt-2 text-slate-500"></p>
  </section>
''')

# Emergency types
emergency_btns = [
    ("Cardiology", "Cardiac", "❤"),
    ("Trauma", "Accident", "⚡"),
    ("Multi-Specialty", "ICU", "🛡"),
    ("Neurology", "Neurology", "🧠"),
    ("Trauma & Emergency", "Trauma", "🚨"),
]
btn_html = ""
for spec, label, icon in emergency_btns:
    btn_html += f'<button type="button" data-emergency="{spec}" class="emergency-type-btn glass rounded-2xl p-6 text-center hover:scale-105 transition border-2 border-transparent" data-aos="zoom-in"><span class="text-3xl block mb-2">{icon}</span><span class="font-semibold">{label}</span></button>'

body_parts.append(f'''
  <section id="emergency" class="py-20 bg-white">
    <div class="max-w-7xl mx-auto px-4 text-center mb-12" data-aos="fade-up">
      <h2 class="text-4xl font-bold mb-3">Select Emergency Type</h2>
      <p class="text-slate-600">Tap a category to filter matching hospitals</p>
    </div>
    <div class="max-w-7xl mx-auto px-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">{btn_html}</div>
  </section>
''')

# Filters
body_parts.append('''
  <section id="filters" class="py-16 bg-gradient-to-b from-mediblue-50 to-white">
    <div class="max-w-7xl mx-auto px-4" data-aos="slide-left">
      <div class="glass rounded-3xl p-8 shadow-lg">
        <h2 class="text-2xl font-bold mb-6">Filter Hospitals</h2>
        <div class="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div><label class="text-sm font-medium text-slate-600">City</label><select id="filter-city" class="w-full mt-2 px-4 py-3 rounded-xl border"><option value="">All Cities</option></select></div>
          <div><label class="text-sm font-medium text-slate-600">Specialization</label><select id="filter-specialization" class="w-full mt-2 px-4 py-3 rounded-xl border"><option value="">All</option></select></div>
          <div><label class="text-sm font-medium text-slate-600">Min. Rating</label><select id="filter-rating" class="w-full mt-2 px-4 py-3 rounded-xl border"><option value="">Any</option><option value="4.5">4.5+</option><option value="4.0">4.0+</option><option value="3.5">3.5+</option></select></div>
          <div><label class="text-sm font-medium text-slate-600">Emergency</label><select id="filter-emergency" class="w-full mt-2 px-4 py-3 rounded-xl border"><option value="">All</option><option value="true">Emergency Only</option><option value="false">Non-Emergency</option></select></div>
          <div class="flex items-end gap-2"><button type="button" id="apply-filters" class="flex-1 py-3 bg-mediblue-600 text-white rounded-xl font-semibold">Apply</button><button type="button" id="reset-filters" class="px-4 py-3 border rounded-xl">Reset</button></div>
        </div>
      </div>
    </div>
  </section>
''')

# Hospitals
body_parts.append('''
  <section id="hospitals" class="py-20">
    <div class="max-w-7xl mx-auto px-4">
      <div class="flex flex-col sm:flex-row justify-between gap-4 mb-10" data-aos="fade-up">
        <div><h2 class="text-4xl font-bold">Available Hospitals</h2><p id="hospitals-subtitle" class="text-slate-600 mt-2">Loading...</p></div>
        <button type="button" id="refresh-hospitals" class="px-5 py-2.5 glass rounded-xl font-medium hover:scale-105 transition">Refresh</button>
      </div>
      <div id="hospitals-grid" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"></div>
      <div id="hospitals-empty" class="hidden text-center py-16 glass rounded-3xl text-slate-500">No hospitals found.</motion>
    </div>
  </section>
'''.replace('</motion>', '</' + D + '>'))

# Nearby
body_parts.append('''
  <section id="nearby" class="py-20 bg-mediblue-900 text-white">
    <div class="max-w-7xl mx-auto px-4 text-center mb-10" data-aos="fade-up">
      <h2 class="text-4xl font-bold mb-3">Hospitals Near You</h2>
      <p class="text-mediblue-200 mb-6">Enable location to find the closest emergency-ready facilities</p>
      <button type="button" id="locate-btn" class="px-8 py-3 bg-white text-mediblue-900 font-semibold rounded-2xl hover:scale-105 transition">Use My Location</button>
    </div>
    <div data-aos="zoom-in" class="glass-dark rounded-3xl h-64 sm:h-80 mb-10 flex items-center justify-center border border-white/10 mx-4 sm:mx-auto max-w-7xl">
      <div class="text-center"><p class="text-4xl mb-2">📍</p><p class="font-medium">Map Integration Ready</p><p id="map-coords" class="text-sm text-mediblue-300 mt-1">Coordinates will appear here</p></div>
    </div>
    <div id="nearby-grid" class="max-w-7xl mx-auto px-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-6"></div>
    <p id="nearby-empty" class="text-center text-mediblue-300 mt-8">Click "Use My Location" to load nearby hospitals.</p>
  </section>
''')

# Footer
body_parts.append('''
  <footer class="bg-white border-t py-16">
    <div class="max-w-7xl mx-auto px-4 grid md:grid-cols-3 gap-12">
      <div data-aos="fade-right"><h3 class="font-bold text-xl text-mediblue-900 mb-2">MediLink</h3><p class="text-slate-600 text-sm">Hackathon healthcare platform for faster emergency hospital access.</p></div>
      <div data-aos="fade-up"><h3 class="font-bold mb-2">Emergency Hotline</h3><a href="tel:108" class="text-2xl font-bold text-medicoral-600">108 — Ambulance</a></motion>
      <motion data-aos="fade-left"><h3 class="font-bold mb-4">Connect</h3><div class="flex gap-3"><a href="#" class="w-10 h-10 rounded-full bg-mediblue-100 flex items-center justify-center hover:bg-mediblue-600 hover:text-white transition">𝕏</a><a href="#" class="w-10 h-10 rounded-full bg-mediblue-100 flex items-center justify-center hover:bg-mediblue-600 hover:text-white transition">in</a><a href="https://github.com/Anum-Damudi/MEDI_LINK" class="w-10 h-10 rounded-full bg-mediblue-100 flex items-center justify-center hover:bg-mediblue-600 hover:text-white transition">GH</a></div></div>
    </div>
    <p class="text-center text-sm text-slate-500 mt-12">&copy; 2026 MediLink Hackathon. Flask API + Tailwind CSS.</p>
  </footer>

  <script src="https://unpkg.com/aos@2.3.4/dist/aos.js"></script>
  <script src="js/app.js"></script>
</body></html>
'''.replace('<motion ', '<' + D + ' ').replace('</motion>', '</' + D + '>'))

body = "".join(body_parts)
# cleanup any stray motion tags
body = body.replace("<motion", "<" + D).replace("</motion>", "</" + D + ">")

out = head + body
Path("index.html").write_text(out, encoding="utf-8")
print("Wrote index.html", len(out), "chars")
