"""Gera as páginas do site a partir do desenho da LP (Main.dc.html) e dos arquivos desta pasta.
Uso: python3 build.py teste|site <raiz do repositório do site>"""
import pathlib, re, sys
modo, raiz = sys.argv[1], pathlib.Path(sys.argv[2])
aqui = pathlib.Path(__file__).parent
dc = (aqui / 'project' / 'Main.dc.html').read_text(encoding='utf-8')
vendor = (raiz / 'gestao-de-compras-e-fornecedores' / 'index.html').read_text(encoding='utf-8').split('\n')
prefixo = '/teste' if modo == 'teste' else ''
base = prefixo + '/ferramentas-de-compras/'
corpo = dc[dc.index('<x-dc>'):dc.index('</body>')]
linha = lambda trecho: next(l for l in vendor if trecho in l)
medicao_topo = '\n'.join([linha('googletagmanager.com/gtag/js'), linha("gtag('config','G-SPNFCFG29B')"), linha('clarity.ms/tag')])
medicao_fim = '\n'.join([linha("sessionStorage.setItem('ob_utm'"), linha("fbq('init'"), linha('facebook.com/tr?id=')])
hs = linha('js.hs-scripts.com/45901870.js')
titulo = '8 ferramentas de compras do Deyel Vendor Management, grátis até 15/01 | Optaris do Brasil'
desc = 'Comprador: teste grátis, com os seus dados, 8 ferramentas do Deyel Vendor Management. Busca de fornecedores, pedido de cotação, comparador pelo custo real e CBS e IBS do item. Acesso por e-mail corporativo, até 15/01.'
pagina = f'''<!DOCTYPE html>
<html lang="pt-BR">
<head>
{medicao_topo if modo == 'site' else '<!-- página de teste: sem medição de anúncios -->'}
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{titulo}</title>
<meta name="description" content="{desc}">
<meta name="robots" content="{'index,follow,max-image-preview:large' if modo == 'site' else 'noindex,nofollow'}">
<link rel="canonical" href="https://www.optarisbrasil.com/ferramentas-de-compras/">
<meta property="og:type" content="website">
<meta property="og:title" content="{titulo}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="https://www.optarisbrasil.com/ferramentas-de-compras/">
<meta property="og:image" content="https://www.optarisbrasil.com/og-vendor-calculadora-v1.jpg">
<script src="/support.js"></script>
{hs}
{medicao_fim if modo == 'site' else ''}
<script>window.LP_CFG={{base:'{modo}'}};</script>
<script src="{base}assets/enviar.js"></script>
<script src="/whatsapp-ref.js" defer></script>
</head>
<body>
{corpo}
{'<script src="/linkedin-insight.js"></script>' if modo == 'site' else ''}
</body>
</html>
'''
saida = raiz / base.strip('/')
(saida / 'assets').mkdir(parents=True, exist_ok=True)
(saida / 'acesso').mkdir(parents=True, exist_ok=True)
(saida / 'index.html').write_text(pagina, encoding='utf-8')
hub = (aqui / 'hub.html').read_text(encoding='utf-8').replace('__ASSETS__', base + 'assets/').replace('__LP__', base)
(saida / 'acesso' / 'index.html').write_text(hub, encoding='utf-8')
for nome in ('acesso.js', 'enviar.js'):
    (saida / 'assets' / nome).write_text((aqui / nome).read_text(encoding='utf-8'), encoding='utf-8')
print('gerado em', saida)
