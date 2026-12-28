// Stockroom goods. Each has a name, Spanish name, facts shown on a match, and two recall questions.
// Question: [topic, stem, right answer, [three wrong answers], why, Spanish help (optional)]
export const ITEMS = [
{ id:'vitk', n:'Vitamin K1', es:'Vitamina K1', f:[
  'Antidote for anticoagulant rodenticide. Long-acting products need about 4 weeks.',
  'PT is the first test to prolong, because factor VII has the shortest half-life.',
  'Recheck PT 48 hours after the last dose.'], q:[
  ['TX','A dog ate anticoagulant rodenticide. Which clotting test becomes prolonged first?','PT',['aPTT','Buccal mucosal bleeding time','Platelet count'],'PT measures factor VII, which has the shortest half-life of the vitamin K factors, so it runs out first.','rodenticide = raticida'],
  ['TX','A dog that ate brodifacoum bait is bleeding into its chest. Which vitamin is the antidote?','Vitamin K1',['Vitamin K3','Vitamin B1','Vitamin C'],'K1 (phytonadione) lets the liver make working clotting factors again. K3 is not effective and can cause oxidative damage.','bait = cebo']]},
{ id:'atropine', n:'Atropine', es:'Atropina', f:[
  'Blocks muscarinic receptors. It treats the SLUDGE signs of organophosphate poisoning.',
  'In horses it slows the gut and can cause colic.',
  'Avoid it while an alpha-2 agonist is keeping blood pressure high.'], q:[
  ['TX','Organophosphate poisoning: which drug reverses the salivation and slow heart rate?','Atropine',['Pralidoxime (2-PAM)','Naloxone','Flumazenil'],'Atropine blocks muscarinic receptors. Pralidoxime reactivates the enzyme and mainly helps the nicotinic signs.','salivation = sialorrea'],
  ['PH','Why is atropine used with caution in horses?','It can cause ileus and colic',['It causes laminitis within minutes','It is a banned opioid','It causes hemolysis'],'Atropine reduces gut motility. In horses that can lead to ileus and colic.','ileus = íleo']]},
{ id:'calcium', n:'Calcium 23%', es:'Calcio', f:[
  'Milk fever: give calcium borogluconate IV, slowly, while you listen to the heart.',
  'In hyperkalemia, calcium gluconate protects the heart. It does not lower potassium.',
  'Milk fever usually strikes older dairy cows within 72 hours of calving.'], q:[
  ['SA','A blocked tomcat has a potassium of 9.0 mmol/L. What does IV calcium gluconate do?','Protects the heart; potassium stays the same',['Lowers potassium quickly','Relaxes the urethra','Corrects the azotemia'],'Calcium stabilizes the heart muscle within minutes. Insulin with dextrose and fluids are what bring potassium down.','blocked = obstruido'],
  ['LA','You are giving IV calcium to a down cow. What must you monitor while it runs?','Heart rate and rhythm',['Rectal temperature','Rumen contractions','Pupil size'],'Calcium given too fast causes arrhythmias and can kill the cow. Listen to the heart the whole time.','down cow = vaca caída']]},
{ id:'propofol', n:'Propofol', es:'Propofol', f:[
  'Give slowly and to effect. Apnea and low blood pressure are the main risks.',
  'It gives unconsciousness but no pain relief.',
  'Repeated daily doses can cause Heinz bodies in cats.'], q:[
  ['AN','What is the most common problem right after a rapid IV bolus of propofol?','Apnea',['Malignant hyperthermia','Hypertension','Vomiting'],'A fast bolus depresses breathing. Give it slowly, to effect, with a tube and oxygen ready.','apnea = apnea'],
  ['AN','Propofol alone is not enough for a painful procedure because it lacks:','Analgesia',['Hypnosis','Muscle relaxation','A fast onset'],'Propofol is a hypnotic. Pain relief has to come from another drug, such as an opioid or a local block.','analgesia = analgesia']]},
{ id:'ketamine', n:'Ketamine', es:'Ketamina', f:[
  'Dissociative anesthetic that blocks NMDA receptors.',
  'Alone it causes muscle rigidity. Pair it with a benzodiazepine or an alpha-2.',
  'Controlled drug: Schedule I of the CDSA in Canada, C-III in the US.'], q:[
  ['AN','Ketamine works mainly by blocking which receptor?','NMDA',['Mu opioid','Alpha-2 adrenergic','Muscarinic'],'Ketamine is an NMDA receptor antagonist, which is also why low doses help with pain.'],
  ['AN','Ketamine alone causes stiff muscles. What is a good drug to pair it with?','Midazolam',['Furosemide','Atropine','Maropitant'],'A benzodiazepine (or an alpha-2 agonist) relaxes the muscles that ketamine makes rigid.','stiff = rígido']]},
{ id:'charcoal', n:'Activated charcoal', es:'Carbón activado', f:[
  'Binds many toxins in the gut, but not xylitol, ethylene glycol or metals.',
  'Never give it to an animal that cannot protect its airway.',
  'Repeat doses help with toxins that recirculate through the liver and gut.'], q:[
  ['TX','Activated charcoal binds which of these poorly?','Xylitol',['Theobromine','Bromethalin','Ibuprofen'],'Xylitol is absorbed fast and binds poorly. Alcohols and metals also bind poorly.','to bind = unirse, fijar'],
  ['TX','Which patient should NOT be given oral activated charcoal?','An obtunded dog with no gag reflex',['An alert dog that ate chocolate','An alert cat that ate a toxic pill','A calm dog 30 minutes after ibuprofen'],'Without a gag reflex the charcoal can be aspirated into the lungs.','gag reflex = reflejo nauseoso']]},
{ id:'chlorhex', n:'Chlorhexidine', es:'Clorhexidina', f:[
  'Keeps working on the skin for hours, even with some organic matter present.',
  'Dilute to 0.05% for wound lavage.',
  'Keep it away from eyes and the middle ear.'], q:[
  ['SX','What is the main advantage of chlorhexidine over povidone-iodine for skin prep?','Longer residual activity',['It is safe in the eye','It kills all spores','It needs no contact time'],'Chlorhexidine binds to skin and keeps working. It is also less affected by blood and debris.','skin prep = preparación de la piel'],
  ['SX','Which chlorhexidine concentration is right for lavage of an open wound?','0.05%',['2%','4%','10%'],'Stronger solutions damage healing tissue. 0.05% still kills bacteria.','lavage = lavado']]},
{ id:'iodine', n:'Povidone-iodine', es:'Yodopovidona', f:[
  'Blood, pus and debris inactivate it. Clean first, then apply.',
  'Dilute solution, without detergent, is the choice around the eyes.',
  'Contact time matters: let it work before you drape.'], q:[
  ['SX','Which antiseptic is preferred for prep around the eyes?','Dilute povidone-iodine solution',['Chlorhexidine scrub','70% alcohol','Povidone-iodine scrub with detergent'],'Chlorhexidine, alcohol and detergents injure the cornea. Dilute iodine solution is much safer.','scrub = jabón antiséptico'],
  ['SX','What most reduces the activity of povidone-iodine?','Organic matter such as blood',['Room temperature','Clipped hair','Sterile saline rinse'],'Iodine binds to organic material and is used up. Clean the site first.']]},
{ id:'fluids', n:'IV fluids', es:'Líquidos IV', f:[
  'Deficit in liters = body weight in kg × % dehydration.',
  'Lactated Ringer’s contains calcium: do not run it in the same line as blood.',
  'In shock, give a bolus, reassess, then repeat if needed.'], q:[
  ['BA','A 20 kg dog is 8% dehydrated. What is its fluid deficit?','1.6 L',['0.8 L','2.4 L','0.16 L'],'Deficit (L) = kg × % dehydration = 20 × 0.08 = 1.6 L.','deficit = déficit'],
  ['AN','Why avoid lactated Ringer’s in the same line as a blood transfusion?','Its calcium can trigger clotting',['Its lactate destroys red cells','It has no sodium','It blocks oxygen uptake'],'Calcium overcomes the citrate anticoagulant in stored blood. Use 0.9% saline with blood products.','clotting = coagulación']]},
{ id:'syringe', n:'Syringe', es:'Jeringa', f:[
  'Volume (mL) = dose (mg/kg) × weight (kg) ÷ concentration (mg/mL).',
  'Convert first: pounds ÷ 2.2 = kilograms.',
  'A 1% solution contains 10 mg per mL.'], q:[
  ['PH','A 10 kg dog needs 2 mg/kg of a drug that comes as 10 mg/mL. What volume do you give?','2 mL',['0.2 mL','5 mL','20 mL'],'10 kg × 2 mg/kg = 20 mg. 20 mg ÷ 10 mg/mL = 2 mL.'],
  ['PH','A bottle is labeled 2% lidocaine. How many mg are in each mL?','20 mg',['2 mg','0.2 mg','200 mg'],'1% = 10 mg/mL, so 2% = 20 mg/mL.']]},
{ id:'suture', n:'Suture (PDS)', es:'Sutura', f:[
  'Polydioxanone: absorbable monofilament that keeps its strength for weeks. Good for the linea alba.',
  'The holding layer of the abdomen is the external rectus sheath.',
  'Braided suture can wick bacteria. Avoid it in contaminated wounds.'], q:[
  ['SX','Which suture is the best choice to close a dog’s linea alba?','Polydioxanone',['Silk','Chromic gut','Braided polyester'],'It is a monofilament that holds for weeks while the fascia heals. Gut loses strength too soon, and braided sutures can harbor bacteria.','linea alba = línea alba'],
  ['SX','Which layer must every bite include when you close a ventral midline celiotomy?','External rectus sheath',['Peritoneum','Subcutaneous fat','Rectus muscle only'],'The external sheath is the strength layer. Closing the peritoneum adds nothing.','bite = toma de tejido']]},
{ id:'scalpel', n:'Scalpel', es:'Bisturí', f:[
  'No. 10: large skin incisions. No. 11: stab incisions. No. 15: small, precise cuts.',
  'Hold the skin tight and cut in one smooth stroke.',
  'Never recap or pass a loose blade hand to hand.'], q:[
  ['SX','Which scalpel blade is best for a stab incision?','No. 11',['No. 10','No. 15','No. 20'],'No. 11 has a sharp point, made for stab incisions such as the start of a cystotomy.','stab incision = incisión punzante'],
  ['SX','Which blade is the usual choice for a long skin incision in a dog?','No. 10',['No. 11','No. 12','No. 15'],'The curved belly of the No. 10 cuts a long line smoothly. No. 15 is for small, precise work.','blade = hoja']]},
{ id:'steth', n:'Stethoscope', es:'Fonendoscopio', f:[
  'Mitral valve disease: systolic murmur, loudest at the left apex.',
  'PDA: continuous “machinery” murmur high at the left heart base.',
  'A healthy adult horse has a resting heart rate of 28–44 beats per minute.'], q:[
  ['SA','Where is the murmur of mitral valve disease loudest?','Left apex',['Left heart base','Right heart base','Over the trachea'],'The mitral valve projects to the left apex. Left base murmurs suggest aortic, pulmonic or PDA problems.','murmur = soplo'],
  ['LA','What is the normal resting heart rate of an adult horse?','28–44 per minute',['48–84 per minute','70–120 per minute','12–20 per minute'],'Persistently above 60 in a horse with colic is a warning sign.','resting = en reposo']]},
{ id:'cone', n:'E-collar', es:'Collar isabelino', f:[
  'Keep it on until the sutures come out, usually 10–14 days.',
  'In the first 3–5 days a wound depends almost entirely on its sutures.',
  'The most common cause of a spay wound opening is the patient licking it.'], q:[
  ['SX','When does a sutured wound depend most on its sutures?','The first 3–5 days (lag phase)',['Days 10–14','Week 6','During remodeling'],'In the lag phase there is almost no collagen, so the sutures do all the holding.','lag phase = fase de latencia'],
  ['SX','When are skin sutures usually removed after a routine spay?','10–14 days',['2–3 days','28–30 days','60 days'],'By then the skin edges have enough strength. Slow healers may need longer.','spay = esterilización de la hembra']]},
{ id:'thermo', n:'Thermometer', es:'Termómetro', f:[
  'Dog and cat: 100.5–102.5 °F (38.1–39.2 °C).',
  '°F = °C × 1.8 + 32.',
  'A cow with milk fever is often cold, not feverish.'], q:[
  ['BA','What is a normal rectal temperature for a dog?','38.1–39.2 °C (100.5–102.5 °F)',['36.0–37.2 °C (96.8–99.0 °F)','39.8–40.9 °C (103.6–105.6 °F)','35.0–36.0 °C (95.0–96.8 °F)'],'Dogs and cats run warmer than people.'],
  ['BA','A dog’s temperature is 40 °C. What is that in Fahrenheit?','104 °F',['100 °F','102 °F','108 °F'],'40 × 1.8 + 32 = 104 °F. North American charts often use Fahrenheit.']]},
{ id:'ettube', n:'Endotracheal tube', es:'Tubo endotraqueal', f:[
  'A capnograph trace is the best proof the tube is in the trachea.',
  'Bulldogs and Pugs: keep the tube in until they are fully awake and object to it.',
  'Cats: a drop of lidocaine on the larynx helps prevent laryngospasm.'], q:[
  ['AN','What best confirms that an endotracheal tube is in the trachea?','A steady capnograph waveform',['Chest movement','SpO2 of 99%','Fog inside the tube'],'CO2 in every breath means the tube is in the airway. SpO2 can stay normal for minutes after a wrong intubation.','trachea = tráquea'],
  ['AN','When should you extubate a Bulldog after airway surgery?','When it is fully awake and objects to the tube',['At the first swallow','As soon as the vaporizer is off','While still deeply asleep'],'Brachycephalic dogs can obstruct as they wake. Leave the tube in as long as they accept it.','to extubate = extubar']]},
{ id:'bandage', n:'Bandage', es:'Vendaje', f:[
  'Splints and Robert Jones bandages are for injuries below the elbow or stifle.',
  'Immobilize the joint above and the joint below the fracture.',
  'Swollen or cold toes mean the bandage is too tight: remove it.'], q:[
  ['SX','Which fracture can a Robert Jones bandage stabilize for transport?','Tibia',['Femur','Humerus','Pelvis'],'It works only below the elbow and stifle. Above them it acts as a pendulum and makes the fracture worse.','stifle = babilla, rodilla'],
  ['SX','To stabilize a fracture with a splint you must immobilize:','The joints above and below it',['Only the fracture site','Only the joint above','The whole spine'],'Movement at either neighboring joint moves the fracture ends.','splint = férula']]},
{ id:'gloves', n:'Exam gloves', es:'Guantes', f:[
  'Glove up for ringworm, sarcoptic mange, leptospirosis and any rabies suspect.',
  'Closed gloving keeps bare fingers inside the gown cuffs.',
  'Gloves do not replace handwashing.'], q:[
  ['PU','Which skin disease in a kitten can spread to its owner?','Dermatophytosis (ringworm)',['Demodicosis','Atopic dermatitis','Pemphigus foliaceus'],'Microsporum canis is zoonotic. The others are not.','ringworm = tiña'],
  ['SX','In closed gloving, what keeps the gloves sterile?','Your fingers stay inside the gown cuffs',['An assistant holds your bare hands','You rinse the gloves in alcohol','You powder your hands'],'Bare skin never touches the outside of the glove or the cuff.','cuff = puño']]},
{ id:'dewormer', n:'Ivermectin paste', es:'Ivermectina', f:[
  'Dogs with the MDR1 (ABCB1) mutation, such as Collies, are at risk of neurotoxicity.',
  'Treat horses and sheep by fecal egg count, not by calendar.',
  'A fecal egg count reduction test shows if the drug still works.'], q:[
  ['PH','Which breed is most likely to carry the MDR1 (ABCB1) mutation?','Collie',['Labrador Retriever','Beagle','Boxer'],'Herding breeds such as Collies and Australian Shepherds carry it. High doses of ivermectin can cause coma.','herding = pastoreo'],
  ['PU','What best slows resistance to dewormers in a flock?','Treat selected animals, guided by testing',['Deworm everyone every 3 weeks','Give half doses','Use one drug for life'],'Untreated animals keep some susceptible worms in the population. Underdosing and frequent blanket treatment select for resistance.','flock = rebaño']]},
{ id:'rabies', n:'Rabies vaccine', es:'Vacuna antirrábica', f:[
  'First dose at 12 weeks or older, a booster 1 year later, then every 1–3 years by label and law.',
  'To test for rabies, send the head chilled, never frozen.',
  'A healthy dog that bites a person: 10-day observation.'], q:[
  ['PU','What is the minimum age for a puppy’s first rabies vaccine on most North American labels?','12 weeks',['4 weeks','6 weeks','8 weeks'],'Given earlier, maternal antibodies can block the response.','booster = refuerzo'],
  ['PU','How do you send a rabies suspect’s head to the laboratory?','Chilled, not frozen',['Frozen solid','In formalin only','At room temperature'],'The test is a fluorescent antibody test on fresh brain. Freezing delays testing and damages the tissue.','chilled = refrigerado']]},
{ id:'fluorescein', n:'Fluorescein', es:'Fluoresceína', f:[
  'Green stain means exposed stroma: a corneal ulcer.',
  'Descemet’s membrane does not stain. A clear, deep center is an emergency.',
  'Stain positive? No topical steroids.'], q:[
  ['SA','A deep corneal crater stains at the edges, but the center stays clear. What is it?','Descemetocele',['Superficial ulcer','Cataract','Dry eye'],'Descemet’s membrane does not take up fluorescein. The eye is close to rupturing.','crater = cráter'],
  ['SA','A dog’s cornea is fluorescein positive. Which eye drug is contraindicated?','Topical dexamethasone',['Topical antibiotic','Atropine','Autologous serum'],'Steroids slow healing and can make the ulcer melt.','ulcer = úlcera']]},
{ id:'magnet', n:'Rumen magnet', es:'Imán ruminal', f:[
  'Holds swallowed wire in the reticulum. It treats and prevents hardware disease.',
  'The reticulum lies just behind the diaphragm and the heart.',
  'Brisket edema and muffled heart sounds mean the pericardium is involved.'], q:[
  ['LA','A rumen magnet is used to treat and prevent:','Traumatic reticuloperitonitis',['Left displaced abomasum','Frothy bloat','Johne’s disease'],'Swallowed wire stays on the magnet instead of piercing the reticulum.','hardware disease = reticulitis traumática'],
  ['LA','A cow with hardware disease now has brisket edema and muffled heart sounds. What happened?','Septic pericarditis',['Mitral valve disease','Heartworm','Milk fever'],'The wire passed through the diaphragm into the pericardium. The prognosis is poor.','brisket = papada, pecho']]},
{ id:'thiamine', n:'Thiamine (B1)', es:'Tiamina', f:[
  'First choice for a blind ruminant whose pupils still react.',
  'High-sulfur or high-grain diets can cause polioencephalomalacia.',
  'Bracken fern and horsetail destroy thiamine in horses.'], q:[
  ['LA','A feedlot steer is blind and head-pressing, but its pupils respond to light. What do you give?','Thiamine',['Penicillin','Calcium','Vitamin K1'],'Cortical blindness with normal pupil reflexes points to polioencephalomalacia.','head-pressing = apoya la cabeza contra objetos'],
  ['TX','Horses that eat bracken fern become deficient in which vitamin?','Thiamine (B1)',['Vitamin D','Vitamin K','Vitamin E'],'Bracken contains a thiaminase that destroys vitamin B1.','bracken fern = helecho marranero (Pteridium)']]},
{ id:'penicillin', n:'Penicillin', es:'Penicilina', f:[
  'Blocks bacterial cell wall building. Works best while bacteria are growing.',
  'High doses treat listeriosis in ruminants.',
  'Never give procaine penicillin IV.'], q:[
  ['PH','How does penicillin kill bacteria?','It blocks cell wall cross-linking',['It binds the 30S ribosome','It inhibits DNA gyrase','It blocks folate synthesis'],'Beta-lactams bind penicillin-binding proteins. 30S is tetracyclines and aminoglycosides; gyrase is fluoroquinolones.','cell wall = pared celular'],
  ['LA','A ewe on silage is circling, with one drooping ear and drooling on one side. Which drug do you choose?','High-dose penicillin',['Thiamine alone','Ivermectin','Magnesium sulfate'],'One-sided cranial nerve signs plus silage suggest listeriosis.','silage = ensilaje']]},
{ id:'chocolate', n:'Chocolate', es:'Chocolate', f:[
  'The toxins are theobromine and caffeine. Baking chocolate is the worst.',
  'Signs: vomiting, restlessness, fast heart, tremors.',
  'Activated charcoal helps, because theobromine recirculates.'], q:[
  ['TX','Which substance in chocolate is most responsible for poisoning in dogs?','Theobromine',['Xylitol','Persin','Tartaric acid'],'Dogs clear theobromine very slowly, so signs can last for days.'],
  ['TX','Gram for gram, which chocolate is most dangerous to a dog?','Unsweetened baking chocolate',['Milk chocolate','White chocolate','Chocolate ice cream'],'The darker and less sweet the chocolate, the more theobromine it has.','baking = de repostería']]},
{ id:'grapes', n:'Grapes', es:'Uvas', f:[
  'Grapes and raisins can cause acute kidney injury in dogs.',
  'The dose is unpredictable, so treat every exposure as serious.',
  'Early vomiting, then IV fluids and kidney values for 48–72 hours.'], q:[
  ['TX','Which organ do grapes and raisins damage in dogs?','Kidneys',['Liver','Pancreas','Retina'],'They cause acute tubular injury. Tartaric acid is the suspected cause.','raisins = uvas pasas'],
  ['TX','A bright, alert dog ate raisins 30 minutes ago. What is the first step?','Induce vomiting',['Wait for creatinine to rise','Give vitamin K1','Give furosemide'],'Early decontamination in an alert patient removes the toxin before it is absorbed.','to induce = provocar']]},
{ id:'lily', n:'Lily', es:'Lirio', f:[
  'True lilies destroy a cat’s kidneys. Even the pollen or vase water is enough.',
  'Start IV fluids early, ideally within 18 hours.',
  'Dogs usually get only an upset stomach.'], q:[
  ['TX','A cat chewed an Easter lily. What is the main danger?','Acute kidney injury',['Liver failure','Hemolysis','Blindness'],'All parts of Lilium and Hemerocallis plants are nephrotoxic to cats.','lily = lirio, azucena'],
  ['TX','A cat ate lily leaves 2 hours ago. Besides decontamination, what matters most?','Early IV fluids for 48–72 hours',['Vitamin K1 for 4 weeks','N-acetylcysteine','Oral potassium bromide'],'Early diuresis protects the kidneys. Once the cat stops making urine, the prognosis is poor.']]},
{ id:'antifreeze', n:'Antifreeze', es:'Anticongelante', f:[
  'Ethylene glycol: first “drunk”, then kidney failure.',
  'Look for calcium oxalate monohydrate crystals in the urine.',
  'Fomepizole works only if given early.'], q:[
  ['TX','Which urine crystals suggest ethylene glycol poisoning?','Calcium oxalate monohydrate',['Struvite','Cystine','Ammonium biurate'],'Ethylene glycol is metabolized to oxalate, which binds calcium and deposits in the kidneys.','antifreeze = anticongelante'],
  ['TX','Fomepizole treats ethylene glycol poisoning by blocking:','Alcohol dehydrogenase',['Aldehyde dehydrogenase','Cyclooxygenase','Acetylcholinesterase'],'Without that enzyme, ethylene glycol is not turned into its toxic metabolites.']]},
{ id:'gum', n:'Xylitol gum', es:'Chicle con xilitol', f:[
  'In dogs, xylitol causes a surge of insulin and low blood sugar.',
  'Hypoglycemia can start within 30–60 minutes.',
  'Liver failure can follow 1–3 days later.'], q:[
  ['TX','What is the first danger after a dog eats xylitol gum?','Hypoglycemia',['Hyperkalemia','Methemoglobinemia','Hypercalcemia'],'Xylitol makes the canine pancreas release insulin. Check glucose and give dextrose if it is low.','gum = chicle'],
  ['TX','A dog recovers from xylitol hypoglycemia. Which organ do you watch over the next 3 days?','Liver',['Lungs','Spleen','Thyroid'],'Higher doses cause acute liver necrosis.']]},
{ id:'insulin', n:'Insulin U-40', es:'Insulina', f:[
  'Caninsulin (Vetsulin in the US) is U-40: use only U-40 syringes.',
  'Ketoacidosis: fluids first, then regular insulin.',
  'Diabetic cats can go into remission with good control and a low-carbohydrate diet.'], q:[
  ['SA','A dog goes home on Caninsulin. Which syringes does the owner need?','U-40',['U-100','1 mL tuberculin','U-500'],'Caninsulin has 40 units per mL. A U-100 syringe would give the wrong dose.','owner = dueño'],
  ['SA','A dog has diabetic ketoacidosis and is 10% dehydrated. What is the first treatment?','IV fluids',['Long-acting insulin','Oral glipizide','A large meal'],'Restore volume first, then start regular insulin and watch potassium and phosphate.']]},
{ id:'edta', n:'EDTA tube', es:'Tubo con EDTA', f:[
  'Lavender top: for blood counts and smears.',
  'EDTA in a chemistry sample gives false high potassium and false low calcium.',
  'Fill it to the line and mix it gently.'], q:[
  ['PA','Which tube do you use for a CBC?','Lavender top (EDTA)',['Red top (no additive)','Light blue top (citrate)','Gray top (fluoride)'],'EDTA preserves cell shape. Citrate is for clotting tests.','CBC = hemograma'],
  ['PA','A chemistry panel shows very high potassium and very low calcium in a healthy dog. What is the likely cause?','EDTA contamination',['Addison’s disease','Milk fever','Lipemia'],'Potassium EDTA adds potassium and binds calcium. Redraw the sample.','sample = muestra']]},
{ id:'fleachew', n:'Flea and tick chew', es:'Antipulgas masticable', f:[
  'Isoxazolines kill fleas and ticks, and also treat mange mites.',
  'Class warning: seizures. Take care in epileptic dogs.',
  'For flea allergy, treat every pet in the house.'], q:[
  ['PH','Isoxazoline chews carry a class warning for which side effect?','Seizures',['Blindness','Kidney failure','Bone marrow loss'],'Use with caution in dogs with a history of seizures.','seizures = convulsiones'],
  ['SA','A dog scratches wildly, its ear edges are crusted and skin scrapes are negative. What do you do?','Treat for sarcoptic mange anyway',['Rule out mange completely','Give steroids for a year','Shave and wait'],'Scrapes often miss Sarcoptes. A strong itch with ear-margin lesions justifies a treatment trial.','mange = sarna']]},
];
