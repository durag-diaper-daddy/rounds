// The missing word for every supply fact: right, wrong, wrong. English / Spanish, in the same order as the facts.
const R = `
vitk
4 weeks|4 days|1 week / 4 semanas|4 días|1 semana
factor VII|factor VIII|fibrinogen / factor VII|factor VIII|fibrinógeno
48 hours|2 hours|2 weeks / 48 horas|2 horas|2 semanas
atropine
muscarinic|nicotinic|opioid / muscarínicos|nicotínicos|opioides
colic|laminitis|hives / cólico|laminitis|urticaria
high|low|normal / alta|baja|normal
calcium
heart|rumen|lungs / corazón|rumen|pulmón
heart|liver|kidneys / corazón|hígado|riñón
72 hours|3 weeks|6 weeks / 72 horas|3 semanas|6 semanas
propofol
Apnea|Vomiting|Fever / apnea|vómito|fiebre
pain relief|amnesia|sedation / el dolor|la ansiedad|la conciencia
Heinz bodies|mast cells|bladder stones / cuerpos de Heinz|mastocitos|cálculos urinarios
ketamine
NMDA|GABA|dopamine / NMDA|GABA|dopamina
rigidity|relaxation|paralysis / rigidez|relajación|parálisis
C-III|C-II|C-V / C-III|C-II|C-V
charcoal
xylitol|ibuprofen|theobromine / xilitol|ibuprofeno|teobromina
airway|skin|eyes / vía aérea|piel|vista
liver|lungs|spleen / hígado|pulmón|bazo
chlorhex
hours|seconds|minutes / horas|segundos|minutos
0.05%|2%|4% / 0.05 %|2 %|4 %
middle ear|elbow|back / oído medio|codo|lomo
iodine
inactivate|strengthen|preserve / inactivan|refuerzan|conservan
detergent|water|iodine / detergente|agua|yodo
drape|clip|scrub / poner los campos|rasurar|lavar la piel
fluids
% dehydration|heart rate|temperature / % de deshidratación|frecuencia cardiaca|temperatura
calcium|iron|glucose / calcio|hierro|glucosa
reassess|stop|wait a day / reevalúa|suspende|espera un día
syringe
concentration|temperature|age / concentración|temperatura|edad
2.2|4.5|10 / 2.2|4.5|10
10 mg|1 mg|100 mg / 10 mg|1 mg|100 mg
suture
weeks|hours|days / semanas|horas|días
external rectus sheath|peritoneum|subcutaneous fat / la vaina externa del recto|el peritoneo|la grasa subcutánea
Braided|Monofilament|Steel / trenzada|monofilamento|de acero
scalpel
stab incisions|bone cuts|skin grafts / incisiones punzantes|cortes de hueso|injertos de piel
one smooth stroke|many short strokes|a sawing motion / un solo trazo suave|muchos trazos cortos|vaivén de sierra
recap|count|discard / reencapuches|cuentes|descartes
steth
left apex|right side|neck / ápex izquierdo|lado derecho|cuello
continuous|systolic|diastolic / continuo|sistólico|diastólico
28–44|70–120|120–160 / 28–44|70–120|120–160
cone
10–14 days|2–3 days|6–8 weeks / 10–14 días|2–3 días|6–8 semanas
its sutures|its collagen|its bandage / sus suturas|su colágeno|su vendaje
licking it|sleeping|eating / la lama|duerma|coma
thermo
100.5–102.5 °F|96.8–99.0 °F|103.6–105.6 °F / 38.1–39.2 °C|36.0–37.2 °C|39.8–40.9 °C
1.8|2.2|0.5 / 1.8|2.2|0.5
cold|hot|sweaty / fría|caliente|sudada
ettube
capnograph|pulse oximeter|blood pressure / capnografía|oximetría|presión
fully awake|still asleep|half sedated / bien despiertos|aún dormidos|medio sedados
lidocaine|ketamine|atropine / lidocaína|ketamina|atropina
bandage
below|above|right at / por debajo del|por encima del|justo en el
above|opposite|inside / de arriba|opuesta|de adentro
too tight|too loose|too short / aprieta demasiado|está flojo|está corto
gloves
leptospirosis|diabetes|hip dysplasia / leptospirosis|diabetes|displasia de cadera
gown cuffs|pockets|cap / los puños de la bata|los bolsillos|el gorro
do not|always|usually / no|siempre|casi siempre
dewormer
Collies|Beagles|Labradors / Collies|Beagles|Labradores
fecal egg count|coat color|age / el conteo de huevos fecales|el color del pelaje|la edad
the drug still works|the animal is pregnant|the dose was late / el fármaco todavía funciona|el animal está preñado|la dosis llegó tarde
rabies
12 weeks|4 weeks|8 weeks / 12 semanas|4 semanas|8 semanas
chilled|in formalin|at room temperature / refrigerada|en formol|a temperatura ambiente
10-day|2-day|6-month / 10 días|2 días|6 meses
fluorescein
corneal ulcer|cataract|glaucoma / úlcera corneal|catarata|glaucoma
does not stain|stains green|stains red / no se tiñe|se tiñe de verde|se tiñe de rojo
steroids|antibiotics|lubricants / esteroides|antibióticos|lubricantes
magnet
reticulum|abomasum|colon / retículo|abomaso|colon
heart|kidneys|uterus / corazón|riñón|útero
pericardium|rumen|liver / pericardio|rumen|hígado
thiamine
blind|lame|bloated / ciego|cojo|timpanizado
sulfur|fiber|water / azufre|fibra|agua
horsetail|clover|oats / la cola de caballo|el trébol|la avena
penicillin
cell wall|DNA|ribosome / la pared bacteriana|el ADN bacteriano|el ribosoma
listeriosis|rabies|Johne’s disease / la listeriosis|la rabia|la enfermedad de Johne
IV|IM|SC / IV|IM|SC
chocolate
Baking chocolate|Milk chocolate|White chocolate / chocolate para hornear|chocolate con leche|chocolate blanco
fast heart|slow heart|green urine / corazón rápido|corazón lento|orina verde
recirculates|evaporates|hardens / recircula|se evapora|se endurece
grapes
kidney|liver|lung / renal|hepática|pulmonar
unpredictable|very high|well known / impredecible|muy alta|bien conocida
kidney values|thyroid values|X-rays / valores renales|valores tiroideos|radiografías
lily
kidneys|lungs|eyes / riñones|pulmones|ojos
18 hours|5 days|2 weeks / 18 horas|5 días|2 semanas
an upset stomach|kidney failure|heart block / malestar digestivo|falla renal|bloqueo cardiaco
antifreeze
kidney failure|hair loss|blindness / falla renal|caída del pelo|ceguera
calcium oxalate monohydrate|struvite|cystine / oxalato de calcio monohidratado|estruvita|cistina
early|with food|after 3 days / pronto|con comida|al tercer día
gum
insulin|adrenaline|calcium / la insulina|la adrenalina|el calcio
30–60 minutes|3–4 days|2 weeks / 30–60 minutos|3–4 días|2 semanas
Liver|Lung|Thyroid / hepática|pulmonar|tiroidea
insulin
U-40|U-100|U-500 / U-40|U-100|U-500
fluids|a big meal|steroids / líquidos|comida|esteroides
remission|seizures|heat / remisión|convulsiones|celo
edta
blood counts|blood sugar|clotting tests / hemogramas|glucosa|coagulación
potassium|sodium|chloride / potasio|sodio|cloro
gently|hard|the next day / con suavidad|con fuerza|al día siguiente
fleachew
mange mites|tapeworms|heartworms / los ácaros de la sarna|las tenias|el gusano del corazón
seizures|hair loss|coughing / convulsiones|caída del pelo|tos
every pet|only the dog|only the cat / a todas las mascotas|solo al perro|solo al gato
`;
export const BLANKS = {}; { let k = ''; for (const l of R.trim().split('\n')) { if (!l.includes('|')) { k = l; BLANKS[k] = []; } else { const [e, s] = l.split(' / '); BLANKS[k].push([e.split('|'), s.split('|')]); } } }
// split a fact around its missing word, whole words only: [before, after, ...]
export const cutAt = (text, word) => { const L = /[\p{L}\d]/u, out = []; let a = 0, i = 0; while ((i = text.indexOf(word, i)) >= 0) { const e = i + word.length; if ((i && L.test(text[i - 1]) && L.test(word[0])) || (e < text.length && L.test(text[e]) && L.test(word[word.length - 1]))) { i++; continue; } out.push(text.slice(a, i)); a = i = e; } out.push(text.slice(a)); return out; };
