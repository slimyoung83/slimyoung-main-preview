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
            elif name == 'stories':
                cards = []
                for x in items:
                    video = x['youtubeId']
                    if not re.fullmatch(r'[A-Za-z0-9_-]{11}', video):
                        raise ValueError('Invalid YouTube ID: '+video)
                    runtime['videoIds'].append(video)
                    cards.append('<article class="arm-video-card"><button type="button" data-arm-video="'+esc(video)+'" aria-label="'+esc(x['playLabel'])+'"><img src="'+esc(x['thumbnail'])+'" width="480" height="360" alt="'+esc(x['alt'])+'" loading="lazy"><span aria-hidden="true">▶</span></button><h3>'+esc(x['title'])+'</h3><p>'+esc(x['description'])+'</p><a href="https://www.youtube.com/watch?v='+video+'" target="_blank" rel="noopener noreferrer">유튜브 원문 보기 ↗</a></article>')
                result = result.replace('{{items}}', ''.join(cards))
                if not items:
                    result = ''
            elif name in ('recovery', 'system'):
                tag = 'li' if name == 'recovery' else 'article'
                result = result.replace('{{items}}', ''.join('<'+tag+'><h3>'+esc(x['title'])+'</h3><p>'+esc(x['text'])+'</p></'+tag+'>' for x in items))
                if name == 'system':
                    principle = section.get('principleConfig')
                    attrs = ' data-principle-config="'+esc(json.dumps(principle, ensure_ascii=False, separators=(',', ':')))+'"' if principle else ''
                    result = result.replace('{{principle}}', '<div data-lipo-principle'+attrs+'></div>' if section.get('usePrinciple') else '')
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
                    result = re.sub(r'(<p class="arm-small" id="region-caption">).*?(</p>)', lambda m:m[1]+esc(section.get('caption', item['view']))+m[2], result)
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
    if re.search(r'\{\{[^}]+\}\}', shell):
        raise ValueError('Unresolved template placeholder')
    return shell


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--config', type=Path, default=ROOT/'treatment-pages/arm-liposuction.json')
    parser.add_argument('--output', type=Path, default=ROOT/'arm-liposuction.html')
    args = parser.parse_args()
    config = json.loads(args.config.read_text(encoding='utf-8'))
    ending = '\r\n' if args.output.exists() and b'\r\n' in args.output.read_bytes() else '\n'
    args.output.write_text(build(config), encoding='utf-8', newline=ending)
