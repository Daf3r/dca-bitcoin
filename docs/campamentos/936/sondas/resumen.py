from pathlib import Path
import sys,json,collections
from statistics import median
def enlaces(e):
 return sum(e['links'].values())
def carga(q):
 f={}
 for k in ['antes','prepara','lluvia','despues']:
  total=collections.Counter()
  for r in q['filas']:
   if r['etapa']!=k:continue
   for paso,rr in r['trabajo'].items():total.update(rr)
  f[k]=total
 return f
tit='mapa entrada tratamiento almacena caso enlacesMontaje enlacesSeco enlacesTrasLluvia progSeco progFin memGeomSeco memGeomFin primerEnlace sesiones extras Paux dibujoAux bytesAux Pdirecto Preflejo Psombras alEntrar huesos Tn ausentes'.split()
def filas():
 for f in sys.argv[1:]:
  for r in Path(f).read_text().splitlines():
   q=json.loads(r)
   assert not q['error'] and not q['perdido']
   assert q['entrada']=='seco' or q['fin']['lluvia']==q['fin']['frente']==1
   a,b,c=(q[x] for x in ['primero','seco','despues'])
   d=q['trabajo'];k=carga(q)
   p=k['prepara'];l=k['lluvia'];ca=(u for u in q['enlaces'] if u['etapa']=='lluvia')
   ps=collections.Counter(u['paso'] for u in ca)
   assert sum(ps.values())==l['P']
   datos=[q['mapa'],q['entrada'],d['metodo'],d['paquete'],q['letra'],enlaces(a),enlaces(b),enlaces(c),b['programas'],c['programas'],b['formas'],c['formas'],min((u['s'] for u in q['enlaces'] if u['etapa']=='lluvia'),default='-'),d['sesiones'],sum(x['p'] for x in d['extras']),p['P'],d['dibujos'],p['datos'],ps['principal'],ps['reflejo'],ps['sombra'],l['datos'],l['huesos'],l['Tn'],len(q['ausentes'])]
   assert len(datos)==len(tit)
   yield datos
if __name__=='__main__':
 print(*tit,sep='\t')
 for q in filas():print(*q,sep='\t')
