// QR modelo 2, ISO/IEC 18004. Solo el modo byte ASCII para location.origin
// normalizado por el navegador y el pase. Nivel M en los cuatro tamaños.
// Los datos y los píxeles se calculan al mostrar el código, nunca viajan a
// un generador externo ni terminan en una ruta, un <img> o un registro.
const formatos = [
  // Versión, bloques de datos (bytes), paridad por bloque, centros de alineación.
  [5, [43,43], 24, [6,30]],
  [6, [27,27,27,27], 16, [6,34]],
  [10, [43,43,43,43,44], 26, [6,28,50]],
  [14, [40,40,40,40,41,41,41,41,41], 24, [6,26,46,66]],
];

function producto(a,b) {
  let n=0;
  while(b) {
    if(b&1)n^=a;
    b>>=1;
    a=(a<<1)^(a&128?0x11d:0);
  }
  return n;
}

// Reed-Solomon en GF(256). Cada bloque tiene sus propios símbolos de
// recuperación. Se intercalan primero los datos y luego la paridad.
function palabras(texto,[version,bloques,paridad]) {
  const capacidad=bloques.reduce((a,b)=>a+b);
  const datos=new Uint8Array(capacidad);
  let pos=0;
  function escribir(n,cantidad) {
    for(let i=cantidad-1;i>=0;i--,pos++)datos[pos>>3]|=(n>>i&1)<<(7-(pos%8));
  }
  escribir(4,4);
  escribir(texto.length,version<10?8:16);
  for(let i=0;i<texto.length;i++)escribir(texto.charCodeAt(i),8);
  escribir(0,4);
  const usados=pos/8;
  for(let j=usados;j<capacidad;j++)datos[j]=(j-usados)%2?0x11:0xec;

  // g(x) = producto de (x + 2^i) para i desde 0 hasta paridad − 1.
  const g=new Uint8Array(paridad+1);
  g[0]=1;
  for(let i=0,raiz=1;i<paridad;i++,raiz=producto(raiz,2)) {
    for(let j=i;j>=0;j--)g[j+1]^=producto(g[j],raiz);
  }
  let inicio=0;
  const filas=bloques.map(n=>{
    const fila=new Uint8Array(n+paridad);
    const trozo=datos.subarray(inicio,inicio+n);
    fila.set(trozo);
    inicio+=n;
    for(let i=0;i<n;i++){
      const alto=fila[i];
      if(alto)for(let j=1;j<=paridad;j++)fila[i+j]^=producto(alto,g[j]);
    }
    fila.set(trozo);
    return fila;
  });
  const salida=[];
  for(let i=0;i<bloques.at(-1);i++)filas.forEach((f,k)=>{if(i<bloques[k])salida.push(f[i]);});
  for(let i=0;i<paridad;i++)filas.forEach((f,k)=>salida.push(f[bloques[k]+i]));
  return salida;
}

function bch(dato,grado,generador) {
  let resto=dato<<grado;
  for(let i=5;i>=0;i--)if(resto&(1<<(i+grado)))resto^=generador<<i;
  return dato<<grado|resto;
}

function formato(m,id) {
  const n=m.length, valor=bch(id,10,0x537)^0x5412; // M = 00
  for(let i=0;i<15;i++){
    const bit=valor>>i&1;
    if(i<8)m[i<6?i:i+1][8]=bit;
    else m[8][i===8?7:14-i]=bit;
    if(i<8)m[8][n-i-1]=bit;
    else m[n-15+i][8]=bit;
  }
  m[n-8][8]=1;
}

function plantilla([version,,,centros]) {
  const n=17+4*version;
  const m=Array.from({length:n},()=>new Uint8Array(n).fill(2)); // 2 = disponible
  for(let i=0;i<n;i++)m[i][6]=m[6][i]=1-i%2;
  function cuadrado(x,y,r) {
    for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
      const a=x+i,b=y+j;
      if(a<0||b<0||a>=n||b>=n)continue;
      const d=Math.max(Math.abs(i),Math.abs(j));
      m[b][a]=Number(r===4?d<2||d===3:d!==1);
    }
  }
  cuadrado(3,3,4);
  cuadrado(n-4,3,4);
  cuadrado(3,n-4,4);
  for(const y of centros)for(const x of centros) {
    if((y===6&&(x===6||x===n-7))||(y===n-7&&x===6))continue;
    cuadrado(x,y,2);
  }
  if(version>=7) {
    const v=bch(version,12,0x1f25);
    for(let i=0;i<18;i++){
      const a=n-11+i%3,b=Math.floor(i/3);
      m[a][b]=m[b][a]=v>>i&1;
    }
  }
  formato(m,0);
  return m;
}

const mascaras=[
  (x,y)=>(x+y)%2, (_,y)=>y%2, x=>x%3, (x,y)=>(x+y)%3,
  (x,y)=>(Math.floor(y/2)+Math.floor(x/3))%2,
  (x,y)=>x*y%2+x*y%3, (x,y)=>(x*y%2+x*y%3)%2,
  (x,y)=>((x+y)%2+x*y%3)%2,
];

function penalizacion(m) {
  const n=m.length;
  let puntos=0, negros=0;
  for(let a=0;a<n;a++) {
    for(let eje=0;eje<2;eje++){
      let anterior=-1, repeticiones=0, bits=0;
      for(let b=0;b<n;b++){
        const v=eje?m[b][a]:m[a][b];
        if(!eje) {
          negros+=v;
          if(a&&b&&v===anterior&&v===m[a-1][b]&&v===m[a-1][b-1])puntos+=3;
        }
        repeticiones=v===anterior?repeticiones+1:1;
        anterior=v;
        if(repeticiones>=5)puntos+=repeticiones===5?3:1;
        bits=(bits<<1|v)&2047;
        if(b>=10&&(bits===0x5d0||bits===0x05d))puntos+=40;
      }
    }
  }
  return puntos+10*Math.floor(Math.abs(20*negros/(n*n)-10));
}

export function qrVisita(texto) {
  if(!texto||texto.length>362||/[^!-~]/.test(texto))return null;
  const f=formatos.find(([version,bloques])=>texto.length+(version<10?2:3)<=bloques.reduce((a,b)=>a+b));
  if(!f)return null;
  const bytes=palabras(texto,f), base=plantilla(f), n=base.length;
  let minimo=Infinity, elegido;
  for(const [id,regla] of mascaras.entries()){
    const m=base.map(fila=>fila.slice());
    formato(m,id);
    let p=0, sube=true;
    for(let der=n-1;der>0;der-=2) {
      if(der===6)der--; // columna de sincronización
      for(let i=0;i<n;i++) {
        const y=sube?n-1-i:i;
        for(let x=der;x>=der-1;x--){
          if(m[y][x]!==2)continue;
          const dato=((bytes[p>>3]??0)>>(7-p%8))&1;
          m[y][x]=dato^Number(regla(x,y)===0);
          p++;
        }
      }
      sube=!sube;
    }
    const puntos=penalizacion(m);
    if(puntos<minimo){minimo=puntos;elegido=m;}
  }
  return elegido;
}
