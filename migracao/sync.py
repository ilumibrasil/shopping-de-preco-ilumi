#!/usr/bin/env python3
"""Sincronização diária: envios dos vendedores -> planilha do Drive e dashboard/dados.json.

Uso:
  python3 sync.py <dados.json atual> <pasta com os JSON das visitas> <ids já na planilha (txt, 1 por linha)> <saida>

Gera em <saida>/:
  novas_comparacoes.json  linhas (listas) para anexar na aba Comparacoes, na ordem COLS
  novas_lojas.json        linhas para anexar na aba Lojas, na ordem COLS_LOJA
  dados.json              dados.json atualizado (base + envios), para o GitHub
  resumo.json             contagens
Cada arquivo da pasta de visitas pode ser um objeto de visita, uma lista delas,
ou linhas JSON {"id":..,"data":{visita}} como o db_list grava.
"""
import json, os, sys, datetime

COLS = ['id', 'data', 'origem', 'loja_ilumi', 'cidade', 'uf', 'regiao', 'canal', 'linha', 'item', 'produto_ilumi', 'codigo',
        'preco_ilumi', 'concorrente', 'produto_concorrente', 'preco_concorrente', 'dif_rs', 'dif_pct', 'situacao', 'confianca',
        'no_mapa', 'base', 'foto_ilumi', 'foto_conc', 'obs']
COLS_LOJA = ['loja', 'cidade', 'uf', 'regiao', 'canal', 'data', 'fotos', 'leituras', 'ilumi', 'porte', 'lat', 'lon']


def visitas(pasta):
    out = []
    for nome in sorted(os.listdir(pasta)):
        txt = open(os.path.join(pasta, nome), encoding='utf-8').read().strip()
        if not txt:
            continue
        try:
            objs = json.loads(txt)
            objs = objs if isinstance(objs, list) else [objs]
        except json.JSONDecodeError:
            objs = [json.loads(l) for l in txt.splitlines() if l.strip().startswith('{')]
        for o in objs:
            v = o.get('data', o) if isinstance(o.get('data'), dict) else o
            if 'comparacoes' in v or 'leituras' in v:
                v.setdefault('id', o.get('id'))
                out.append(v)
    return out


def main(dados_path, pasta, ids_path, saida):
    os.makedirs(saida, exist_ok=True)
    d = json.load(open(dados_path, encoding='utf-8'))
    ja = {l.strip() for l in open(ids_path, encoding='utf-8')} if os.path.exists(ids_path) else set()
    ids_base = {c['id'] for c in d['comparativo']}
    lojas_base = {l['loja'].strip().lower() for l in d['lojas']}
    novas, lojas_novas = [], []
    for v in visitas(pasta):
        for c in v.get('comparacoes') or []:
            c = {**c, 'autor': v.get('autor'), 'visita': v.get('id')}
            if c['id'] not in ids_base:
                d['comparativo'].append(c); ids_base.add(c['id'])
            if c['id'] not in ja:
                novas.append(['' if c.get(k) is None else c.get(k) for k in COLS]); ja.add(c['id'])
        nome = (v.get('cliente') or '').strip()
        if nome and nome.lower() not in lojas_base:
            ilumi = sorted({r.get('linha') for r in v.get('leituras') or [] if str(r.get('marca', '')).lower() == 'ilumi' and r.get('linha')})
            l = {'loja': nome, 'cidade': v.get('cidade'), 'uf': v.get('uf'), 'regiao': v.get('regiao'), 'canal': v.get('canal'),
                 'data': v.get('data'), 'fotos': len(v.get('fotos') or []), 'leituras': len(v.get('leituras') or []),
                 'ilumi': ', '.join(ilumi) or 'não vista', 'porte': 'não informado', 'lat': v.get('lat'), 'lon': v.get('lon')}
            d['lojas'].append(l); lojas_base.add(nome.lower())
            lojas_novas.append(['' if l.get(k) is None else l.get(k) for k in COLS_LOJA])
    if novas or lojas_novas:
        d['atualizadoEm'] = datetime.date.today().isoformat()
    json.dump(novas, open(os.path.join(saida, 'novas_comparacoes.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    json.dump(lojas_novas, open(os.path.join(saida, 'novas_lojas.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    json.dump(d, open(os.path.join(saida, 'dados.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    r = {'novas_comparacoes': len(novas), 'novas_lojas': len(lojas_novas), 'total_comparacoes': len(d['comparativo']),
         'total_lojas': len(d['lojas']), 'atualizadoEm': d['atualizadoEm']}
    json.dump(r, open(os.path.join(saida, 'resumo.json'), 'w'), ensure_ascii=False)
    print(json.dumps(r, ensure_ascii=False))


if __name__ == '__main__':
    main(*sys.argv[1:5])
