#!/usr/bin/env python3
"""Publish an explicitly selected image and original prompt as a static, shareable exhibit.
Requires ImageMagick 7 (magick); no AI API or web service. Run from anywhere in the repo.
The prompt bytes are copied unchanged. Only gallery display/share derivatives are encoded.
"""
import argparse, html, json, re, shutil, subprocess, textwrap
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[1]
GALLERY = ROOT / "hall-of-illusions"
BASE = "https://societiesdeadpoet.github.io/Narrative-Hallucinations/"
E = lambda s: html.escape(str(s), quote=True)

def run(*args):
    subprocess.run(["magick", *map(str, args)], check=True)

def metadata(title, desc, slug, image):
    url = BASE + "hall-of-illusions/" + (slug + "/" if slug else "")
    alt = title + " artwork" if slug else (
        "Hall of Illusions. Four gold-framed portraits show a jazz singer, a cat with a teacup, "
        "a woman beside a shattered hourglass, and a masked figure."
    )
    return f'''<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
<link rel="canonical" href="{E(url)}">
<meta property="og:type" content="website">
<meta property="og:title" content="{E(title)}">
<meta property="og:description" content="{E(desc)}">
<meta property="og:url" content="{E(url)}">
<meta property="og:image" content="{E(image)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:alt" content="{E(alt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{E(title)}">
<meta name="twitter:description" content="{E(desc)}">
<meta name="twitter:image" content="{E(image)}">
<meta name="twitter:image:alt" content="{E(alt)}">'''

def page(title, desc, slug, image, content, script=False):
    prefix = "../../" if slug else "../"
    css = "../gallery.css?v=3" if slug else "gallery.css"
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
{metadata(title, desc, slug, image)}
<link rel="icon" href="{prefix}assets/favicon.png">
<link rel="stylesheet" href="{css}">
</head>
<body><main>
<nav aria-label="Site navigation">
<a class="brand" href="{prefix}"><img src="{prefix}assets/nh-eye.png" alt="">Narrative Hallucinations</a>
<div class="nav-links"><a href="{prefix}">Open Studio</a>{'<a href="../">Hall of Illusions</a>' if slug else ''}</div>
</nav>
{content}
<footer>Hall of Illusions · Curated creations from Narrative Hallucinations</footer>
</main>
{'<script src="../gallery.js" defer></script>' if script else ''}
<script data-goatcounter="https://narrativehallucinations.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>
</body></html>
'''

def entry_page(e):
    title, slug, creator, category = (e[k] for k in ("title","slug","creator","category"))
    title_full = title+" | Hall of Illusions"
    desc = title+" by "+creator+" · "+category+" · Original artwork and prompt, made in Narrative Hallucinations."
    image = BASE+"hall-of-illusions/"+slug+"/share.jpg"
    actions = '<button class="btn primary" id="copy-prompt" type="button">Copy original prompt</button> <a class="btn" href="prompt.txt" data-prompt download>Download TXT</a>'
    if e.get("settings"):
        config=json.loads((GALLERY/slug/"settings.json").read_text())
        fragment=quote(json.dumps(config,ensure_ascii=False,separators=(",",":")),safe="")
        actions += f' <a class="btn" href="../../#nh3={fragment}">Load settings into NH</a>'
        actions += ' <a class="btn" href="settings.json" download>Download settings JSON</a>'
    actions += ' <button class="btn" id="share-link" type="button">Copy share link</button>'
    replay = ""
    guidance = ""
    if e.get("replay"):
        replay = """<section class="walkthrough" aria-labelledby="watch">
<h2 id="watch">Watch how it was made</h2>
<video width="320" controls playsinline preload="none" poster="poster.jpg" aria-label="Browser replay of ChatGPT using Narrative Hallucinations" src="replay.mp4"></video>
<p class="note">Browser replay · Music only · <a href="replay.mp4" download>Download video</a></p>
</section>"""
    if e.get("ai_task"):
        guidance = f"""<section class="reference-note ai-guide">
<h2>Give your AI a task</h2>
<p>Copy this task into an AI assistant that can use a browser. Edit the scene, greeting or character before sending.</p>
<blockquote id="ai-task">{E(e['ai_task'])}</blockquote>
<button class="btn primary" type="button" id="copy-task">Copy AI task</button>
<span id="task-status" role="status" aria-live="polite"></span>
<p>NH writes the prompt. If your assistant can’t generate images, take the exported prompt and any references to your image generator.</p>
</section>"""
    reference = """<div class="reference-note"><strong>Make it your own.</strong><p>This prompt is not locked to the character shown. Attach your own character reference and, optionally, your own font specimen in your image generator. The creative settings are shared, but the artwork and scene will be new. RANDOM choices can produce different results even with the same references.</p></div>"""
    tutorial = ""
    if replay or guidance:
        tutorial = f'<div class="tutorial">{replay}{guidance}</div>'
    if e.get("settings") and e.get("ai_task"):
        reference = """<div class="reference-note"><strong>Make it your own</strong><p>Load the settings into NH. In Scene direction, describe your own character. Change the wording under Typography &amp; font interactions, then export the prompt and attach your own character sheet in your image generator.</p></div>"""
    content=f'''<a class="breadcrumb" href="../">← Hall of Illusions</a>
<article class="entry">
<div><a href="artwork.webp" aria-label="Open full artwork"><img class="artwork" src="artwork.webp" alt="{E(title)} artwork by {E(creator)}" fetchpriority="high"></a>{reference if tutorial else ""}</div>
<div>
<p class="byline">{E(creator)} · Alpha {E(e["engine"])} · Reference-driven prompt</p>
<h1>{E(title)}</h1>
<p>{E(category)}</p>
<p class="desc">{E(e["description"])}</p>
{"" if tutorial else reference}
<div class="actions">{actions}</div>
<p class="status" role="status" aria-live="polite"></p>
<p class="note">The original prompt is archived unchanged. The creator’s character and font references are not included.</p>
<details id="prompt-preview"><summary>View full original prompt</summary><pre>Loading prompt…</pre></details>
<noscript><p><a href="prompt.txt">Open original prompt</a></p></noscript>
</div></article>
{tutorial}'''
    (GALLERY/slug/"index.html").write_text(page(title_full,desc,slug,image,content,True),encoding="utf-8")

def gallery_index(entries):
    tiles=[]
    for e in entries:
        slug, title, creator, category=(e[k] for k in ("slug","title","creator","category"))
        extra = ' class="wide"' if e.get("replay") else ""
        label = "Reference-driven prompt"
        if e.get("ai_task"):
            label = "Give a browser-capable AI the studio link and a task. Copy this example to try it yourself."
        link = "View artwork, replay &amp; prompt →" if e.get("replay") else "View artwork &amp; prompt →"
        tiles.append(f'''<article class="tile"><a href="{E(slug)}/"><img{extra} src="{E(slug)}/artwork.webp" alt="{E(title)} artwork" loading="lazy"><div class="tile-body"><h2>{E(title)}</h2><p class="meta">{E(creator)} · {E(category)}</p><p class="reference-label">{label}</p><span class="open">{link}</span></div></a></article>''')
    content='''<h1>Hall of Illusions</h1><p class="intro">Explore original artwork and tested reference-driven prompts. Use the same creative settings with your own character and optional font reference to create a new scene in Narrative Hallucinations.</p><section class="grid" aria-label="Curated artwork">'''+''.join(tiles)+'''</section>'''
    image = BASE + "hall-of-illusions/hall-of-illusions.jpg"
    (GALLERY/"index.html").write_text(page("Hall of Illusions | Narrative Hallucinations","A curated gallery of original artwork and tested generation prompts.",None,image,content),encoding="utf-8")

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--title",required=True);parser.add_argument("--image",type=Path,required=True)
    parser.add_argument("--prompt",type=Path,required=True)
    parser.add_argument("--creator",default="DaMadHattah");parser.add_argument("--category",required=True)
    parser.add_argument("--description",required=True);parser.add_argument("--engine",default="4.0")
    parser.add_argument("--settings",type=Path)
    parser.add_argument("--ai-task",help="Copyable instructions for a browser-capable assistant")
    parser.add_argument("--replay",type=Path,help="MP4 browser replay")
    parser.add_argument("--poster",type=Path,help="JPEG poster for the replay")
    a=parser.parse_args()
    if bool(a.replay) != bool(a.poster):
        parser.error("Provide --replay and --poster together.")
    slug=re.sub(r"[^a-z0-9]+","-",a.title.lower()).strip("-")
    if not slug: parser.error("Title must contain a letter or number.")
    manifest=GALLERY/"entries.json"
    entries=json.loads(manifest.read_text()) if manifest.exists() else []
    if any(e["slug"]==slug for e in entries):parser.error("An exhibit with this title already exists.")
    if not a.image.is_file() or not a.prompt.is_file():parser.error("Image and prompt must be existing files.")
    a.prompt.read_text(encoding="utf-8") # Validate text, but copy exact bytes below.
    if a.settings:
        config=json.loads(a.settings.read_text(encoding="utf-8"))
        if config.get("schema")!="narrative-hallucinations" or not isinstance(config.get("values"),dict):parser.error("Settings must be an NH configuration.")
    target=GALLERY/slug
    if target.exists():parser.error("Entry directory already exists; move it before publishing.")
    target.mkdir(parents=True)
    try:
        shutil.copyfile(a.prompt,target/"prompt.txt")
        if a.settings:shutil.copyfile(a.settings,target/"settings.json")
        run(a.image,"-auto-orient","-strip","-resize","1600x1600>","-quality","92",target/"artwork.webp")
        # A 1200 x 630 social image: fit the whole artwork, preserving its lettering.
        # The right side is reserved for the title and creator, rather than cropping the art.
        font="DejaVu-Sans-Bold"
        title="\n".join(textwrap.wrap(a.title,width=15 if a.replay else 19,break_long_words=True))
        run("-size","1200x630","gradient:#191c32-#392238",
            "(",a.image,"-auto-orient","-resize","492x590","-strip",")","-gravity","West","-geometry","+32+0","-composite",
            "-gravity","NorthWest","-font",font,"-fill","#d7bfff","-pointsize","25","-annotate","+570+105","HALL OF ILLUSIONS",
            "-fill","#ffffff","-pointsize","52","-interline-spacing","4","-annotate","+570+180",title,
            "-fill","#f5d8ac","-pointsize","24","-annotate","+570+476",a.creator,
            "-fill","#c5c6d9","-pointsize","20","-annotate","+570+525","NARRATIVE HALLUCINATIONS",
            "-strip","-quality","92",target/"share.jpg")
        entry={"slug":slug,"title":a.title,"creator":a.creator,"category":a.category,"description":a.description,"engine":a.engine,"settings":bool(a.settings)}
        if a.ai_task:
            entry["ai_task"]=a.ai_task
        if a.replay:
            shutil.copyfile(a.replay,target/"replay.mp4")
            shutil.copyfile(a.poster,target/"poster.jpg")
            entry["replay"]=True
        entry_page(entry)
        entries.insert(0,entry)
        gallery_index(entries)
        manifest.write_text(json.dumps(entries,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    except Exception:
        shutil.rmtree(target)
        raise
    print("Published:",BASE+"hall-of-illusions/"+slug+"/")

if __name__=="__main__":main()
