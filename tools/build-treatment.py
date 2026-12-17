"""Build static, crawlable treatment sections from trusted editorial settings.

No third-party dependencies. Preview fixtures must use --output outside deploy files.
Template HTML is trusted source code, never raw API input. Text fields are escaped.
"""
import argparse
import html
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]


def esc(value):
    return html.escape(str(value), quote=True)


def ordered(items, page):
    exposed = lambda x: x.get('pageExposure', {}).get(page, {'enabled': True, 'order': x['order']})
    return sorted((x for x in items if x.get('published', True) and exposed(x)['enabled']), key=lambda x: exposed(x)['order'])


def consultation_sections(items, markup):
    """Generate linked, readable articles before enhancing the list into tabs."""
    links, panels, seen = [], [], set()
    for number, item in enumerate(items, 1):
        key = item['id']
        if key in seen or not re.fullmatch(r'[a-z][a-z0-9-]*', key):
            raise ValueError('Invalid or duplicate consultation id: '+key)
        seen.add(key)
        name = esc(item['name'])
        image = item['image']
        links.append(
            f'<a href="#{key}" id="select-{key}"><span aria-hidden="true">{number:02}</span>'
            f'<span>{name}<small>{esc(item["summary"])}</small></span><span aria-hidden="true">→</span></a>')
        checks = ''.join('<li>'+esc(point)+'</li>' for point in item['checks'])
        paragraphs = ''.join('<p>'+esc(item[k])+'</p>' for k in ('concern', 'role') if item.get(k))
        panels.append(
            f'<article class="bt-panel" id="{key}" aria-labelledby="title-{key}">'
            f'<figure><img src="{esc(image["src"])}" width="{int(image["width"])}" height="{int(image["height"])}" '
            f'alt="{esc(image["alt"])}" loading="lazy" decoding="async"></figure>'
            f'<div><p class="bt-label">{name}</p><h3 id="title-{key}">{esc(item["heading"])}</h3>'
            f'{paragraphs}'
            f'<h4>상담에서 확인할 점</h4><ul>{checks}</ul>'
            f'<a class="arm-link" href="#consultation">{name} 상담하기 <span aria-hidden="true">↓</span></a>'
            '</div></article>')
    return markup.replace('{{options}}', '\n        '.join(links)).replace('{{panels}}', '\n        '.join(panels))


def device_sections(items, markup):
    """One data set for the overview, navigation and static, linkable articles."""
    cards, tabs, panels = [], [], []
    seen = set()
    for device in items:
        key = device['id']
        if key in seen or not re.fullmatch(r'[a-z][a-z0-9-]*', key):
            raise ValueError('Invalid or duplicate device id: '+key)
        seen.add(key)
        name, energy = esc(device['name']), esc(device['energy'])
        image = (f'<img src="{esc(device["image"])}" width="456" height="286" '
                 f'alt="{name} 장비" loading="lazy" decoding="async">')
        cards.append(
            f'<a class="ll-card" href="#{key}"><span class="ll-product">{image}</span>'
            f'<div><span class="ll-energy">{energy}</span><h3>{name}</h3>'
            f'<p>{esc(device["summary"])}</p><span class="ll-view">원리·특징 보기 '
            '<span aria-hidden="true">↘</span></span></div></a>')
        tabs.append(f'<a id="select-{key}" href="#{key}">{name}</a>')
        features = ''.join('<li>'+esc(x)+'</li>' for x in device['features'])
        checks = ''.join('<li>'+esc(x)+'</li>' for x in device['checks'])
        panels.append(
            f'<article id="{key}" class="ll-panel" aria-labelledby="title-{key}">'
            f'<figure class="ll-product">{image}</figure><div>'
            f'<p class="ll-energy">{energy}</p><h3 id="title-{key}" tabindex="-1">{name}</h3>'
            f'<p class="ll-lead">{esc(device["lead"])}</p><p>{esc(device["principle"])}</p>'
            f'<div class="ll-notes"><div><h4>장비 특징</h4><ul>{features}</ul></div>'
            f'<div><h4>상담 확인점</h4><ul>{checks}</ul></div></div>'
            '<a class="arm-link" href="#consultation">리프팅 상담하기 <span aria-hidden="true">↓</span></a>'
            '</div></article>')
    for key, parts in [('cards', cards), ('tabs', tabs), ('panels', panels)]:
        markup = markup.replace('{{'+key+'}}', '\n      '.join(parts))
    return markup


def device_rows(items):
    return '\n        '.join(
        f'<tr><th scope="row"><a href="#{esc(x["id"])}">{esc(x["name"])}</a></th>'
        f'<td>{esc(x["energy"])}</td><td>{esc(x["feature"])}</td><td>{esc(x["consult"])}</td></tr>'
        for x in items)


def product_sections(items, markup):
    """Render four representations from the same ordered product list."""
    parts = {slot: [] for slot in ('cards', 'options', 'panels', 'productRows')}
    seen = set()
    for item in items:
        key = item['id']
        if not re.fullmatch(r'[a-z][a-z0-9-]*', key) or key in seen:
            raise ValueError('Invalid or duplicate product id: ' + key)
        seen.add(key)
        name = esc(item['name'])
        photo = item['image']
        caption = f'<figcaption>{esc(photo["caption"])}</figcaption>' if photo.get('caption') else ''
        image = (f'<img src="{esc(photo["src"])}" width="{int(photo["width"])}" height="{int(photo["height"])}" '
                 f'alt="{esc(photo["alt"])}" loading="lazy" decoding="async">')
        parts['cards'].append(
            f'<a class="sb-card" href="#{key}"><span class="sb-photo">{image}</span>'
            f'<h3>{name}</h3><p>{esc(item["summary"])}</p>'
            '<span class="sb-view">원리와 특징 보기 <span aria-hidden="true">↘</span></span></a>')
        parts['options'].append(
            f'<a id="select-{key}" href="#{key}">{name}<span aria-hidden="true">→</span></a>')
        parts['panels'].append(
            f'<article id="{key}" class="sb-panel" aria-labelledby="title-{key}">'
            f'<figure class="sb-photo">{image}{caption}</figure>'
            f'<div class="sb-copy"><h3 id="title-{key}" tabindex="-1">{name}</h3>'
            f'<p class="sb-question">{esc(item["heading"])}</p><p>{esc(item["description"])}</p>'
            f'<dl><dt>상담 질문</dt><dd>{esc(item["question"])}</dd>'
            f'<dt>시술 전 확인</dt><dd>{esc(item["precaution"])}</dd></dl>'
            '<div class="sb-actions"><a class="arm-link" href="#consultation">스킨부스터 상담하기 '
            '<span aria-hidden="true">↓</span></a><a class="arm-link" href="#system">시술 원리 보기 '
            '<span aria-hidden="true">↓</span></a><a class="arm-link" href="#compare">7종 비교하기 '
            '<span aria-hidden="true">↓</span></a></div></div></article>')
        parts['productRows'].append(
            f'<tr><th scope="row"><a href="#{key}">{name} <span aria-hidden="true">↗</span></a></th>'
            f'<td>{esc(item["difference"])}</td><td>{esc(item["consult"])}</td></tr>')
    for slot, rows in parts.items():
        markup = markup.replace('{{'+slot+'}}', '\n        '.join(rows))
    return markup


def build(config):
    common = json.loads((ROOT / 'treatment-pages/common-content.json').read_text(encoding='utf-8'))
    def resolve(value):
        if isinstance(value, list):
            return [resolve(item) for item in value]
        if isinstance(value, dict):
            merged = {**common.get(value.get('sharedRef'), {}), **value}
            return {key: resolve(item) for key, item in merged.items()}
        if isinstance(value, str):
            return value.replace("{compressionGarmentName}", config.get("compressionGarmentName", "압박복"))
        return value
    config = resolve(config)
    shell = (ROOT / config.get('shellFile', 'treatment-pages/detail-shell.html')).read_text(encoding='utf-8')
    shell = shell.replace('{{page}}', esc(config['page']))
    for key in ('heroHtml', 'sectionNavigationHtml', 'galleryHtml'):
        shell = shell.replace('{{'+key+'}}', config[key])
    shell = shell.replace('{{title}}', esc(config['metadata']['title'])).replace('{{description}}', esc(config['metadata']['description']))
    shell = shell.replace('{{jsonLd}}', json.dumps(config['metadata']['jsonLd'], ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c'))
    assets = config.get('assets', {})
    defaults = {'sharedStyle': '<link rel="stylesheet" href="shared-treatment.css?v=1.3">',
                'pageStyles': '<link rel="stylesheet" href="arm-liposuction.css?v=1.3">',
                'heroPreload': '<link rel="preload" as="image" href="assets/images/arm-liposuction/hero-v11.webp">',
                'galleryDataScript': '<script src="arm-liposuction-gallery-data.js?v=1.1" defer></script>',
                'pageAdapter': '<script src="arm-liposuction.js?v=1.3" defer></script>',
                'caseDataScript': '<script src="shared-case-data.js?v=grafting-v1-prp" defer></script>',
                'sharedTreatmentScript': '<script src="shared-treatment.js?v=1.3" defer></script>',
                'uiTemplateScript': '<script src="shared-ui-templates.js?v=arm-signature-v1"></script>'}
    for key, fallback in defaults.items():
        value = assets.get(key, fallback)
        if not value:
            shell = re.sub(r'(?m)^[ \t]*'+re.escape('{{'+key+'}}')+r'[ \t]*$', '', shell)
        shell = shell.replace('{{'+key+'}}', value or '')
    runtime = {'regions': {}, 'imageBase': '', 'videoIds': []}
    if config.get('mountGallery'):
        runtime.update({'mountGallery': True, 'page': config['page']})
    for name, section in config['sections'].items():
        result = ''
        if section.get('enabled', True):
            result = (ROOT / section['templateFile']).read_text(encoding='utf-8')
            for key, value in section.get('content', {}).items():
                result = result.replace('{{'+key+'}}', value if key.endswith('Html') else esc(value))
            items = ordered(section.get('items', []), config['page'])
            if name == 'faq':
                result = result.replace('{{items}}', ''.join(
                    '<details><summary>'+esc(x['question'])+'</summary><p>'+esc(x['answer'])+'</p></details>' for x in items))
                if not items:
                    result = ''
            elif name == 'consultations':
                result = consultation_sections(items, result)
            elif name == 'devices':
                result = device_sections(items, result)
            elif name == 'compare' and '{{deviceRows}}' in result:
                devices = ordered(config['sections']['devices']['items'], config['page'])
                result = result.replace('{{deviceRows}}', device_rows(devices))
            elif name == 'stories':
                cards = []
                for x in items:
                    video = x['youtubeId']
                    if not re.fullmatch(r'[A-Za-z0-9_-]{11}', video):
                        raise ValueError('Invalid YouTube ID: '+video)
                    runtime['videoIds'].append(video)
                    start = x.get('startSeconds', 0)
                    if type(start) is not int or start < 0:
                        raise ValueError('Invalid video start time')
                    offset = f' data-start="{start}"' if start else ''
                    watch = 'https://www.youtube.com/watch?v='+video+(f'&amp;t={start}s' if start else '')
                    width, height = x.get('thumbnailSize', [480, 360])
                    if not all(type(n) is int and n > 0 for n in (width, height)):
                        raise ValueError('Invalid video thumbnail dimensions')
                    cards.append(
                        f'<article class="arm-video-card"><button type="button" data-arm-video="{esc(video)}"{offset} '
                        f'aria-label="{esc(x["playLabel"])}"><img src="{esc(x["thumbnail"])}" '
                        f'width="{width}" height="{height}" alt="{esc(x["alt"])}" loading="lazy">'
                        f'<span aria-hidden="true">▶</span></button><h3>{esc(x["title"])}</h3>'
                        f'<p>{esc(x["description"])}</p><a href="{watch}" target="_blank" '
                        'rel="noopener noreferrer">유튜브 원문 보기 ↗</a></article>')
                result = result.replace('{{items}}', ''.join(cards))
                if not items:
                    result = ''
            elif name in ('recovery', 'system'):
                tag = 'li' if name == 'recovery' else 'article'
                result = result.replace('{{items}}', ''.join('<'+tag+'><h3>'+esc(x['title'])+'</h3><p>'+esc(x['text'])+'</p></'+tag+'>' for x in items))
                if name == 'system':
                    principle = section.get('principleConfig')
                    attrs = ' data-principle-config="'+esc(json.dumps(principle, ensure_ascii=False, separators=(',', ':')))+'"' if principle else ''
                    fallback = ''
                    if principle and section.get('principleFallback'):
                        topics = ''.join('<dt>'+esc(step['title'])+'</dt><dd>'+esc(step['text'])+'</dd>'
                                         for step in principle['steps'])
                        fallback = '<noscript><dl>'+topics+'</dl></noscript>'
                    result = result.replace('{{principle}}', '<div data-lipo-principle'+attrs+'>'+fallback+'</div>' if section.get('usePrinciple') else '')
                    editorial = []
                    for block in section.get('editorialBlocks', []):
                        image = block['image']
                        heading = '<h2>'+block['headingHtml']+'</h2>' if block.get('headingHtml') else ''
                        rows = ''.join('<div><h3>'+esc(x['title'])+'</h3><p>'+esc(x['text'])+'</p></div>' for x in block['items'])
                        links = ''.join('<a class="arm-link" href="'+esc(x['href'])+'">'+esc(x['label'])+' ↗</a>' for x in block.get('links', []))
                        editorial.append('<article class="hip-editorial" id="'+esc(block['id'])+'"><figure><img src="'+esc(image['src'])+'" width="'+str(image['width'])+'" height="'+str(image['height'])+'" alt="'+esc(image['alt'])+'" loading="lazy" decoding="async"><figcaption>'+esc(image['caption'])+'</figcaption></figure><div class="hip-editorial-copy">'+heading+'<div class="hip-editorial-points">'+rows+'</div>'+('<p class="hip-editorial-note">'+esc(block['note'])+'</p>' if block.get('note') else '')+'<div class="hip-editorial-links">'+links+'</div></div></article>')
                    if editorial:
                        tail = '<div class="hip-principle-heading"><h2>'+section['principleHeadingHtml']+'</h2></div>' if section.get('principleHeadingHtml') else ''
                        result = result.replace('<div data-lipo-principle', ''.join(editorial)+tail+'<div data-lipo-principle', 1)
                    comparison = section.get('comparison')
                    if comparison:
                        rows = ''.join('<tr><th scope="row">'+esc(row[0])+'</th>'+''.join('<td>'+esc(cell)+'</td>' for cell in row[1:])+'</tr>' for row in comparison['rows'])
                        headers = ''.join('<th scope="col">'+esc(x)+'</th>' for x in comparison.get('headers', ['고려 항목','자가지방이식','보형물']))
                        block = '<div class="arm-graft-comparison"><h3>'+esc(comparison['title'])+'</h3><table><thead><tr>'+headers+'</tr></thead><tbody>'+rows+'</tbody></table><p>'+esc(comparison['note'])+'</p></div>'
                        if comparison.get('position') == 'beforePrinciple':
                            result = result.replace('<div data-lipo-principle', block+'<div data-lipo-principle', 1)
                        else:
                            result = result.replace('</section>', block+'</section>')

                else:
                    link = section.get('relatedLink')
                    result = result.replace('{{relatedLink}}', '<a class="arm-link" href="'+esc(link['href'])+'">'+esc(link['label'])+' <span aria-hidden="true">↗</span></a>' if link else '')
                    image = section['photo']
                    result = result.replace('{{photo}}', '<figure><img src="'+esc(image['src'])+'" width="'+str(int(image['width']))+'" height="'+str(int(image['height']))+'" alt="'+esc(image['alt'])+'" loading="lazy" decoding="async">'+('<figcaption>'+esc(image['caption'])+'</figcaption>' if image.get('caption') else '')+'</figure>')
            elif name == 'design':
                runtime['regions'] = section['regions']
                runtime['imageBase'] = section['imageBase']
                buttons = []
                for i, (key, item) in enumerate(section['regions'].items()):
                    buttons.append('<button type="button" role="tab" id="tab-'+esc(key)+'" aria-controls="region-panel" aria-selected="'+str(i == 0).lower()+'"'+(' tabindex="-1"' if i else '')+' data-region="'+esc(key)+'">'+esc(section['labels'][key])+'</button>')
                result = result.replace('{{tabs}}', ''.join(buttons))
                if section.get('tabLabel'):
                    result = result.replace('aria-label="상담 부위 선택"', 'aria-label="'+esc(section['tabLabel'])+'"')
                if section.get('footnote'):
                    result = result.replace('각 부위는 상담 후보 영역입니다. 모두가 기본 수술에 포함되는 것은 아니며, 적용 범위는 진료 후 결정합니다.', esc(section['footnote']))
                if not buttons:
                    result = ''
                else:
                    key, item = next(iter(section['regions'].items()))
                    result = re.sub(r'(id="region-image"[^>]*alt=")[^"]*', lambda m:m[1]+esc(section.get('initialAlt', item['view']+'의 AI 설명용 모델')), result)
                    caption = section.get('caption') or item.get('caption')
                    note = f'<p class="arm-small" id="region-caption">{esc(caption)}</p>' if caption else ''
                    result = result.replace('{{regionCaption}}', note)
                    result = result.replace('viewBox="0 0 1122 1402"', 'viewBox="0 0 '+str(section['imageWidth'])+' '+str(section['imageHeight'])+'"').replace('width="1122" height="1402"', 'width="'+str(section['imageWidth'])+'" height="'+str(section['imageHeight'])+'"')
                    result = re.sub(r'(<h3 id="region-title">).*?(</h3>)', lambda m:m[1]+esc(item['title'])+m[2], result)
                    result = re.sub(r'(<p id="region-description">).*?(</p>)', lambda m:m[1]+esc(item['text'])+m[2], result)
                    result = re.sub(r'(id="region-image" src=")[^"]+', lambda m:m[1]+esc(section['imageBase']+item['image']+'.webp'), result)
                    result = result.replace('aria-labelledby="tab-arm"', 'aria-labelledby="tab-'+esc(key)+'"')
                    cx,cy,rx,ry,rotation = item['shape']
                    result = re.sub(r'<ellipse id="region-highlight"[^>]*/>', f'<ellipse id="region-highlight" cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" transform="rotate({rotation} {cx} {cy})"/>', result)
        shell = shell.replace('{{section:'+name+'}}', result)
        if not result:
            shell = re.sub(r'<a href="#'+name+r'">.*?</a>', '', shell)
    shell = shell.replace('{{runtime}}', json.dumps(runtime, ensure_ascii=False).replace('<', '\\u003c'))
    if 'products' in config:
        shell = product_sections(ordered(config['products'], config['page']), shell)
    if re.search(r'\{\{[^}]+\}\}', shell):
        raise ValueError('Unresolved template placeholder')
    # Load desktop type after the page-specific rules. Narrow layouts retain their font stack.
    typography = """<link rel="preload" href="assets/fonts/pretendard/PretendardVariable.woff2" as="font" type="font/woff2" crossorigin media="(min-width: 1800px)">
<link rel="preload" href="assets/fonts/cormorant/cormorant-garamond-latin-wght-italic.woff2" as="font" type="font/woff2" crossorigin media="(min-width: 1800px)">
<link rel="stylesheet" href="site-typography.css?v=c1" media="(min-width: 1800px)">
"""
    return shell.replace('</head>', typography + '</head>')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--config', type=Path, default=ROOT/'treatment-pages/arm-liposuction.json')
    parser.add_argument('--output', type=Path, default=ROOT/'arm-liposuction.html')
    args = parser.parse_args()
    config = json.loads(args.config.read_text(encoding='utf-8'))
    ending = '\r\n' if args.output.exists() and b'\r\n' in args.output.read_bytes() else '\n'
    args.output.write_text(build(config), encoding='utf-8', newline=ending)
