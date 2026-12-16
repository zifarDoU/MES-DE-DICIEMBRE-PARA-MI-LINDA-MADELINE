/* Edita solamente los textos entre comillas para personalizar el museo. Los identificadores de las fotografías son permanentes. */
const OBRAS={
1:['Gatitos abrazaditos','Dos gatitos, juntitos. Me encanta tener un dibujito que guarda tanta ternura.'],
2:['Nuestro inicio','Me gusta que hayas querido guardar nuestro comienzo en una cartita. Cada detalle de esta hoja merece su propio lugar.'],
3:['Que lo nuestro dure para siempre','Una florecita y unas palabras que me encanta conservar.'],
4:['Globitos de amor','Me encanta lo adorable que es este dibujito, con sus colores y sus corazoncitos.'],
5:['Una parejita en el mar','Hay algo muy bonito en imaginar un lugar tranquilo para nosotros dos.'],
6:['M + A','Una cartita roja llena de detallitos, fotos y cariño. Gracias por dedicarle tanto tiempo.'],
7:['Feliz cumpleaños, amor','Una cartita de cumpleaños que quiero guardar entre mis recuerdos favoritos.'],
8:['Carta de Ángel','Una parte de los recuerdos de mi cumpleaños, escrita por Ángel.'],
9:['Carta de Hans','Un recuerdo de mi hermano, que también forma parte de ese día especial.'],
10:['Feliz cumpleaños, tetolover','Una carta de Elkin, con humor y cariño. Un recuerdito de mi cumpleaños.'],
11:['Una carta de amistad','Otro recuerdo de las personas que estuvieron presentes en mi cumpleaños.'],
12:['Mis 18','Un collage lleno de cositas que me gustan. Me encanta mirar todos sus pequeños detalles.'],
13:['Bailar juntitos','Dos siluetas en un mundo azul. Me gusta imaginar ese pequeño instante contigo.'],
14:['Minion enamoradito','Hasta los Minions tienen un lugarcito en nuestro museo. ♡'],
15:['Hasta el infinito','Una de esas manualidades que me hacen sonreír cada vez que la veo.'],
16:['Te amo, mi vida','Cuántas palabras bonitas caben en una sola hoja. Gracias por cada detallito.'],
17:['¡Mi niño!','Me encanta lo colorida y tierna que es esta carta. Cada parte tiene su encanto.'],
18:['Hasta la eternidad','Tantas fotos, dibujitos y recuerdos nuestros reunidos en una sola pieza.'],
19:['Una escena bajo las luces','Un cuadrito que merece su propio rinconcito, con esos colores y esa luz tan bonita.'],
20:['Hamstercito','Una cosita chiquita que también se merece su lugar de honor en el museo.'],
21:['Nuestras huellitas navideñas','Dos manitas, dos arbolitos y una Navidad llena de recuerdos. ♡'],
22:['El corazón que inició todo','Este corazoncito tiene un lugar especial: fue el inicio de todo. Gracias por haberme regalado algo que significa tanto para mí. ♡']
};
const SALAS=[
{title:'Donde comenzó todo',desc:'El corazón que inició nuestra historia y las primeras palabras.',ids:[2,22,3,6]},
{title:'Cartitas con el corazón',desc:'Palabras que merecen quedarse para siempre.',ids:[16,18,17]},
{title:'Pequeñas ternuritas',desc:'Un lugar para las cositas que me hacen sonreír.',ids:[1,4,14,15,20]},
{title:'Días especiales',desc:'Regalitos y cartas de cumpleaños, de Made y de personas queridas.',ids:[7,12,8,9,10,11]},
{title:'Un mundo de nosotros',desc:'Cuadritos y recuerdos que quisiera guardar para siempre.',ids:[5,13,19,21]}
];
const FINAL='Feliz mesario, mi amorcito. Gracias por todas estas cositas que has hecho, por cada cartita y por cada dibujo. Quiero que este pequeño museo te recuerde lo mucho que significan para mí. Te amo, mi Madelinda. ♡';
