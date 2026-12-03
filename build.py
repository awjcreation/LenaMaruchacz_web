from pathlib import Path
import json, html, re
from urllib.parse import quote
root = Path(__file__).resolve().parent
cfg = json.loads((root / 'data/site.json').read_text(encoding='utf-8'))
e = html.escape
for lang in ('pl', 'en'):
    pl = lang == 'pl'
    labels = ['O mnie', 'Konkursy', 'Kursy mistrzowskie', 'Muzyczne portfolio', 'Kontakt'] if pl else ['About', 'Competitions', 'Masterclasses', 'Musical Portfolio', 'Contact']
    ids = ['about', 'competitions', 'masterclasses', 'portfolio', 'contact']
    role = cfg['role']
    sections = []
    nav = f""" <a class="nav-start" href="#main">{('Start' if pl else 'Home')}</a><details open><summary>{labels[0]}</summary><div class="subnav"><a href="#biography">{('Biografia' if pl else 'Biography')}</a><a href="#competitions">{labels[1]}</a><a href="#masterclasses">{labels[2]}</a></div></details><a class="nav-portfolio" href="#portfolio">Portfolio</a><a class="nav-downloads" href="#downloads">{("Do pobrania" if pl else "Downloads")}</a><a class="nav-contact" href="#contact">{labels[4]}</a>"""
    icons = {'facebook': '<path d="M14 21v-8h3l.5-3H14V8c0-1 .4-2 2-2h2V3h-3c-3 0-5 2-5 5v2H7v3h3v8z" fill="currentColor"/>', 'instagram': '<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="1.25"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.25"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/>', 'youtube': '<rect x="2" y="5" width="20" height="14" rx="4" fill="currentColor"/><path d="m10 9 6 3-6 3z" fill="#111"/>'}
    social = []
    for key, icon in icons.items():
        url = cfg.get('social', {}).get(key, '')
        label = {'facebook': 'Facebook', 'instagram': 'Instagram', 'youtube': 'YouTube'}[key]
        svg = f'<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">{icon}</svg>'
        social.append(f'<a href="{e(url, quote=True)}" aria-label="{label}" target="_blank" rel="noopener noreferrer">{svg}</a>' if url.startswith('https://') else f'''<span aria-label="{label} – {('link do uzupełnienia' if pl else 'link pending')}" role="img">{svg}</span>''')
    nav += '<div class="social-links">' + ''.join(social) + '</div>'
    for i, l in zip(ids, labels):
        content = ''.join(('<p>' + e(p).replace('\n', '<br>') + '</p>' for p in (root / f'content/{lang}/{i}.txt').read_text(encoding='utf-8').strip().split('\n\n') if p.strip()))
        extra = ''
        if i == 'about':
            extra = '<img class="concert" src="assets/concert.jpg" width="1536" height="1024" loading="lazy" alt="' + ('Występ koncertowy' if pl else 'Concert performance') + '">'
        if i == 'portfolio':
            content += '<div class="recordings">'
            for r in cfg['recordings']:
                if not re.fullmatch('[A-Za-z0-9_-]{11}', r['youtubeId']):
                    continue
                event = r.get('event' if pl else 'eventEn', '')
                description = r.get('pl' if pl else 'en', '')
                featured = ' featured' if r == cfg['recordings'][0] else ''
                content += f"""<article class="portfolio-item{featured}">"""
                if event:
                    content += f'<p class="performance">{"".join("<span>" + e(part.strip()) + "</span>" for part in event.split(" · "))}</p>'
                content += f"""<a class="recording" href="https://www.youtube.com/watch?v={r['youtubeId']}"><span class="video-frame"><img class="video-thumb" src="https://i.ytimg.com/vi/{r['youtubeId']}/hqdefault.jpg" alt="" loading="lazy"><span class="play" aria-hidden="true">▶</span></span><span class="recording-caption">{e(r['composer'])} – {e(r['title'])} ({e(r['year'])})</span></a>"""
                content += f'<p class="work-description">{e(description)}</p></article>'
            content += '</div>'
        if i == 'contact' and cfg['email']:
            content += f"""<p><a href="mailto:{e(quote(cfg['email'], safe='@.+-'))}">{e(cfg['email'])}</a></p>"""
        if i == 'contact':
            if cfg.get('phone'):
                content += f'<p><a href="tel:{e(cfg["phone"], quote=True)}">{e("+48 604 961 061" if cfg["phone"] == "+48604961061" else cfg["phone"])}</a></p>'
            else:
                content += '<p><span>+48 XXX XXX XXX</span></p>'
            content += '<div class="social-links">' + ''.join(social) + '</div>'
            save = 'Zapisz moją wizytówkę' if pl else 'Save my card'
            content += f'<a class="contact-save" href="lena-maruchacz.vcf?v=20261201-12" download="lena-maruchacz.vcf">{save} <svg class="contact-card-icon" width="38" height="30" viewBox="0 0 42 32" aria-hidden="true" focusable="false"><rect x="2" y="4" width="38" height="24" rx="1" stroke="currentColor" stroke-width="1.2" fill="none"/><text x="6" y="21" font-family="Georgia,serif" font-style="italic" font-size="13" fill="currentColor" letter-spacing="-1.5">LM</text><path d="M25 12h10 M25 16h10 M25 20h7" stroke="currentColor" stroke-width=".8"/></svg></a>'
        heading = f'<h2>{e(l)}</h2><div class="rule"></div>'
        if i == 'about':
            heading += content + '<h3 id="biography">' + ('Biografia' if pl else 'Biography') + '</h3>'
            bio_path = root / f'content/{lang}/biography.txt'
            content = ''.join('<p>' + e(p) + '</p>' for p in bio_path.read_text(encoding='utf-8').strip().split('\n\n') if p.strip()) if bio_path.exists() else '<p>' + e("Lena Maruchacz jest młodą saksofonistką specjalizującą się w muzyce klasycznej. Jej repertuar obejmuje utwory solowe, kameralne oraz koncertowe, ze szczególnym uwzględnieniem literatury saksofonowej XX i XXI wieku. Rozwija swój warsztat artystyczny poprzez udział w koncertach, konkursach i kursach mistrzowskich." if pl else "Lena Maruchacz is a young classical saxophonist. Her repertoire spans solo, chamber and concertante works, with a particular focus on twentieth- and twenty-first-century saxophone literature. She develops her artistic skills through concerts, competitions and masterclasses.") + '</p>'
        elif i in ('competitions', 'masterclasses'):
            heading = f'<h3>{e(l)}</h3>'
        elif i == 'portfolio':
            heading = '<h2>Portfolio</h2><div class="rule"></div>'
        sections.append(f'<section class="section {i}" id="{i}"><div class="inner">{extra}<div>{heading}{content}</div></div></section>')
    downloads = '<section class="section downloads" id="downloads"><div class="inner"><div><h2>' + ('Do pobrania' if pl else 'Downloads') + '</h2><div class="rule"></div><div class="download-links"><button type="button" data-zip="photos">' + ('Zdjęcia artystyczne' if pl else 'Artist photographs') + ' (ZIP) ↓</button><button type="button" data-zip="bio">' + ('Biografia – PL / EN' if pl else 'Biography – PL / EN') + ' (ZIP) ↓</button></div></div></div></section>'
    sections.insert(-1, downloads)
    filename = 'index.html' if pl else 'en.html'
    other = 'en.html' if pl else 'index.html'
    skip = 'Przejdź do treści' if pl else 'Skip to content'
    menu = 'Menu'
    cta = 'Poznaj mnie' if pl else 'Get to know me'
    desc = f'Lena Maruchacz – {role}.'
    motto = e((root / f'content/{lang}/motto.txt').read_text(encoding='utf-8').strip())
    page = f'''<!doctype html>\n<html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{desc}</title><meta name="description" content="{desc}"><meta property="og:title" content="{desc}"><meta property="og:type" content="website"><meta property="og:description" content="{desc}"><link rel="alternate" hreflang="{('en' if pl else 'pl')}" href="{other}"><link rel="stylesheet" href="https://www.w3schools.com/w3css/4/w3.css"><link rel="stylesheet" href="css/style.css?v=modern-classical-23"><script src="js/main.js" defer></script><script src="js/downloads.js" defer></script></head><body><a class="skip" href="#main">{skip}</a><header class="site-header"><a class="brand" href="{filename}"><span class="brand-text">Lena Maruchacz<span class="brand-role" lang="en">{e(role)}</span></span></a><button class="menu-toggle" type="button" aria-controls="navigation" aria-expanded="false" aria-label="{menu}" hidden><span class="hamburger" aria-hidden="true"></span></button><nav id="navigation" aria-label="{menu}">{nav}</nav><div class="language"><a href="index.html" lang="pl" hreflang="pl" {('aria-current="page"' if pl else '')}>PL</a> <span aria-hidden="true">|</span> <a href="en.html" lang="en" hreflang="en" {('aria-current="page"' if not pl else '')}>EN</a></div></header><main id="main"><section class="hero"><div class="hero-photo"><img src="assets/hero.jpg" width="1536" height="1024" alt="{('Występ z orkiestrą' if pl else 'Performance with orchestra')}"></div><div class="hero-copy"><h1>Lena<br>Maruchacz</h1><p class="motto">{motto}<span class="motto-author">Claude Debussy</span></p><div class="hero-actions"><a class="cta" href="#portfolio"><svg class="play-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M10 7.5 16 12 10 16.5Z"/></svg> {('Posłuchaj' if pl else 'Listen')}</a><a class="hero-secondary" href="#about" aria-label="Learn more / Dowiedz się więcej">{cta} <span aria-hidden="true">→</span></a></div></div></section>{''.join(sections)}</main><footer>© Lena Maruchacz</footer></body></html>'''
    (root / filename).write_text(page, encoding='utf-8')

# Generate the shared contact card from the same configuration.
def vescape(value):
    return value.replace('\\', '\\\\').replace(';', '\\;').replace(',', '\\,').replace('\n', '\\n')

lines = ['BEGIN:VCARD', 'VERSION:3.0', 'N:Maruchacz;Lena;;;', 'FN:Lena Maruchacz',
         'TITLE:' + vescape(cfg['role']), 'NOTE:' + vescape(cfg['role']), 'URL;TYPE=WORK:' + cfg['website']]
if cfg.get('email'):
    lines.append('EMAIL;TYPE=INTERNET,WORK:' + cfg['email'])
if cfg.get('phone'):
    lines.append('TEL;TYPE=CELL,VOICE:' + cfg['phone'])
for idx, (key, url) in enumerate(cfg['social'].items(), 1):
    if url.startswith('https://'):
        lines.append(f'item{idx}.URL:' + url)
        lines.append(f'item{idx}.X-ABLabel:' + {'facebook': 'Facebook', 'instagram': 'Instagram', 'youtube': 'YouTube'}.get(key, key))
lines.append('END:VCARD')
(root / 'lena-maruchacz.vcf').write_bytes(('\r\n'.join(lines) + '\r\n').encode('utf-8'))
