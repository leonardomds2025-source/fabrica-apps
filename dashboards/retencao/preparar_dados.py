"""Anonimiza a exportação de retenção para o painel "Retenção em foco".

Uso: python3 preparar_dados.py <exportacao.xlsx> <saida-dados.json> <mapa-operadores.csv>
- Descarta cliente, CPF/CNPJ, telefone, protocolo, login e datas de ativação.
- Operadores viram códigos OP-01, OP-02... (o mapa sai num CSV separado, fora do repositório).
- Mantém só o necessário para os indicadores, em formato compacto (dicionários + linhas).
"""
import csv, json, sys
import pandas as pd

origem, saida, mapa = sys.argv[1:4]
df = pd.read_excel(origem)
df = df[df["Retido ?"].isin(["SIM", "NAO"])].copy()           # remove linha de total e vazias
df["dia"] = pd.to_datetime(df["Data Fechamento"]).dt.strftime("%Y-%m-%d")

vol = df["Usuario"].fillna("SEM OPERADOR").value_counts()
codigos = {nome: f"OP-{i + 1:02d}" for i, nome in enumerate(vol.index)}
df["op"] = df["Usuario"].fillna("SEM OPERADOR").map(codigos)

campos = {
    "linha": "Linha de Negócio", "regional": "Regional", "motivo": "Motivo Cancelamento",
    "como": "Motivo Retenção", "supervisor": "Supervisor", "op": "op",
    "subsegmento": "SubSegmento", "segmento": "segmento", "contrato": "Tipo Contrato",
}
dims, cols = {}, {}
for chave, col in campos.items():
    valores = df[col].fillna("—").astype(str).str.strip()
    lista = sorted(valores.unique())
    dims[chave] = lista
    idx = {v: i for i, v in enumerate(lista)}
    cols[chave] = valores.map(idx).tolist()

dias = sorted(df["dia"].unique())
di = {d: i for i, d in enumerate(dias)}
ordem = ["dia", "retido"] + list(campos)
linhas = [
    [di[d], 1 if r == "SIM" else 0] + [cols[k][i] for k in campos]
    for i, (d, r) in enumerate(zip(df["dia"], df["Retido ?"]))
]
json.dump({"ordem": ordem, "dias": dias, "dims": dims, "linhas": linhas}, open(saida, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))

with open(mapa, "w", newline="", encoding="utf-8-sig") as f:
    w = csv.writer(f, delimiter=";"); w.writerow(["codigo", "operador", "atendimentos"])
    for nome, cod in codigos.items(): w.writerow([cod, nome, int(vol[nome])])
print(f"{len(linhas)} registros · {len(dias)} dias · {len(codigos)} operadores codificados")
