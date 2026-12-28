// Outbreak opponents. t = body type (virus, bacteria, fungus, worm, tick, protozoa). line = fact shown when cleared.
export const PATHOGENS = [
{ n:'Canine parvovirus', t:'virus', line:'Unvaccinated pups, bloody diarrhea, low white cells. SNAP fecal test, then fluids.', q:
  ['SA','An unvaccinated 9-week-old puppy has bloody diarrhea. Which blood finding fits parvovirus?','Low white cell count',['High platelet count','High eosinophils','High calcium'],'Parvovirus attacks dividing cells in the bone marrow and gut.','pups = cachorros'] },
{ n:'Rabies virus', t:'virus', line:'Any mammal with sudden behavior change. Gloves on, report, send the head chilled.', q:
  ['PU','A cow is drooling and acting strangely. You think of rabies. What comes first?','Wear gloves and limit human contact',['Look in the mouth with bare hands','Start penicillin','Send it to slaughter'],'Saliva is infectious. Protect people, then contact the authorities.','drooling = babeo'] },
{ n:'Distemper virus', t:'virus', line:'Cough, eye discharge, thick footpads, then muscle twitching. A core vaccine prevents it.', q:
  ['SA','A young unvaccinated dog had a cough and eye discharge, and now has rhythmic muscle twitches. What is likely?','Canine distemper',['Kennel cough','Tetanus','Hypothyroidism'],'Myoclonus after respiratory signs is classic for distemper.','twitches = espasmos'] },
{ n:'Feline panleukopenia', t:'virus', line:'A parvovirus. Kittens infected before birth have cerebellar hypoplasia.', q:
  ['SA','Kittens born with a wide stance and tremors when they reach for food. Which virus infected the queen?','Feline panleukopenia',['Calicivirus','Herpesvirus','FeLV'],'It damages the developing cerebellum. The signs do not get worse with age.','queen = gata'] },
{ n:'Feline coronavirus (FIP)', t:'virus', line:'Young cats: fever, weight loss, thick yellow belly fluid high in protein.', q:
  ['SA','A 1-year-old cat has a fever and straw-colored, sticky, high-protein belly fluid. What is most likely?','FIP',['Heart failure','Ruptured bladder','Hepatic lipidosis'],'High protein with few cells is typical of the wet form of FIP.','straw-colored = color paja'] },
{ n:'Feline leukemia virus', t:'virus', line:'Spread by saliva between friendly cats. Vaccinate all kittens.', q:
  ['SA','How does FeLV mostly spread between cats?','Saliva, through grooming and sharing bowls',['Mosquito bites','Eating mice','Flea dirt'],'FeLV spreads through close friendly contact. FIV spreads mostly through bite wounds.','grooming = acicalamiento'] },
{ n:'Avian influenza', t:'virus', line:'Sudden deaths, swollen heads, blue combs. Report it. Do not treat.', q:
  ['PU','Half a flock dies in two days; the rest have swollen, blue combs. In Canada, whom do you call?','The CFIA',['Health Canada','The local shelter','The feed company'],'Highly pathogenic avian influenza is reportable to the Canadian Food Inspection Agency.','comb = cresta'] },
{ n:'Foot-and-mouth virus', t:'virus', line:'Blisters on mouth, feet and teats. Foreign to Canada: stop movement and report.', q:
  ['PU','A pig in Manitoba has blisters on its snout and feet. What is the next step?','Report to the CFIA and stop animal movement',['Give penicillin and recheck in a week','Vaccinate the herd','Trim the hooves'],'Vesicular diseases look alike, so foot-and-mouth disease must be ruled out officially.','blisters = vesículas, ampollas'] },
{ n:'Equine herpesvirus 1', t:'virus', line:'Fever, then weak hind legs and dribbling urine. Isolate the barn.', q:
  ['LA','Several horses had a fever last week. One now has weak hind legs and dribbles urine. What is likely?','EHV-1 myeloencephalopathy',['Tetanus','Botulism','Strangles'],'A fever outbreak followed by hind limb ataxia and bladder signs fits EHV-1.','to dribble = gotear'] },
{ n:'West Nile virus', t:'virus', line:'Late summer, mosquitoes, twitching muzzle and stumbling. A core horse vaccine.', q:
  ['LA','How do horses catch West Nile virus?','Mosquito bites',['Contact with sick horses','Contaminated hay','Tick bites'],'Birds are the reservoir. Horses are dead-end hosts and do not infect others.','dead-end host = hospedador terminal'] },
{ n:'BVD virus', t:'virus', line:'Persistently infected calves shed virus for life. Find them by ear notch and remove them.', q:
  ['LA','When must a fetus meet BVD virus to be born persistently infected?','Roughly 40–120 days of gestation',['The last week','At birth','After 200 days'],'The immune system is still immature, so it accepts the virus as its own.','ear notch = muesca de oreja'] },
{ n:'Orf virus', t:'virus', line:'Crusts on lamb lips. Zoonotic: nodules on the hands.', q:
  ['PU','Lambs have crusty lips, and the person who bottle-feeds them has a nodule on a finger. What is it?','Orf (contagious ecthyma)',['Bluetongue','Foot-and-mouth disease','Ringworm'],'Orf is a parapoxvirus that spreads to people through skin contact.','crusty = costroso'] },
{ n:'PRRS virus', t:'virus', line:'Late abortions in sows and pneumonia in young pigs.', q:
  ['LA','A swine herd has late-term abortions, weak piglets and coughing growers. Which virus fits best?','PRRS',['Porcine parvovirus','Swine influenza','Rotavirus'],'PRRS causes both reproductive failure and respiratory disease.','sow = cerda'] },
{ n:'Marek’s disease virus', t:'virus', line:'Young chickens with one leg forward and one back. Vaccinate at hatch.', q:
  ['LA','A 12-week-old pullet lies with one leg stretched forward and one back. What is likely?','Marek’s disease',['Coccidiosis','Fowl pox','Egg binding'],'This herpesvirus causes lymphoid tumors in nerves such as the sciatic.','pullet = pollona'] },
{ n:'Equine infectious anemia', t:'virus', line:'Spread by biting flies and needles. Coggins test. Infected for life.', q:
  ['PU','Which test screens horses for equine infectious anemia?','Coggins test',['Schirmer test','FAMACHA score','California Mastitis Test'],'It detects antibodies. A positive horse is a carrier for life, and the disease is reportable.','biting flies = moscas picadoras'] },
{ n:'Strangles', t:'bacteria', line:'Streptococcus equi. Isolate, drain the abscess, find carriers in the guttural pouch.', q:
  ['LA','Where does Streptococcus equi hide in horses that recovered but still spread strangles?','Guttural pouch',['Rumen','Bladder','Frontal sinus'],'Test guttural pouch washes to find silent carriers.','guttural pouch = bolsa gutural'] },
{ n:'Leptospira', t:'bacteria', line:'Urine and standing water. Kidneys and liver. Zoonotic, and now a core dog vaccine.', q:
  ['SA','A dog that swims in ponds has high kidney AND liver values. What should you suspect?','Leptospirosis',['Parvovirus','Addison’s disease','Heartworm'],'Treat with fluids and doxycycline. Handle urine with gloves, because it is zoonotic.','pond = estanque'] },
{ n:'Mannheimia haemolytica', t:'bacteria', line:'Shipping fever: feedlot calves, 1–2 weeks after arrival.', q:
  ['LA','Calves have a fever and labored breathing 10 days after arriving at a feedlot. Which bacterium is the classic cause?','Mannheimia haemolytica',['Moraxella bovis','Clostridium chauvoei','Listeria monocytogenes'],'Stress and viruses let it invade the lungs and cause fibrinous pneumonia.','feedlot = corral de engorde'] },
{ n:'Rhodococcus equi', t:'bacteria', line:'Foals 1–6 months old with lung abscesses. A macrolide plus rifampin.', q:
  ['LA','A 3-month-old foal has a fever, a cough and lung abscesses on ultrasound. What is the usual treatment?','A macrolide plus rifampin',['Penicillin alone','Ivermectin','Metronidazole alone'],'The bacterium lives inside macrophages, so the drugs must get into cells.','foal = potrillo'] },
{ n:'Brucella canis', t:'bacteria', line:'Late abortions in kennels. Zoonotic. Think of it in imported dogs.', q:
  ['PU','A kennel has late abortions, and a stud dog has a swollen testicle. What should you test for?','Brucella canis',['Leptospira','Parvovirus','Herpesvirus'],'It spreads at breeding and in birth fluids, and it can infect people.','stud = semental, macho reproductor'] },
{ n:'Coxiella burnetii', t:'bacteria', line:'Q fever: inhaled from goat and sheep birth fluids.', q:
  ['PU','Someone helped at goat births and now has a fever and pneumonia. Which agent is likely?','Coxiella burnetii',['Brucella canis','Microsporum canis','Dirofilaria immitis'],'Q fever spreads by aerosol from placentas and birth fluids.','kidding = parto de la cabra'] },
{ n:'Anthrax', t:'bacteria', line:'Sudden death, dark blood that does not clot. Do not open the carcass. Report it.', q:
  ['PU','A cow died suddenly, with dark, unclotted blood at the nose. Why must you not open the carcass?','Air makes the bacteria form spores',['It ruins the meat','It attracts ticks','It hides the lesions'],'Spores of Bacillus anthracis survive for decades in soil.','carcass = cadáver'] },
{ n:'Tetanus', t:'bacteria', line:'Stiff “sawhorse” stance after a wound. Antitoxin, penicillin, a dark quiet stall.', q:
  ['LA','A horse is stiff, its third eyelids flash and it can’t open its mouth. It had a nail wound 10 days ago. What is it?','Tetanus',['Botulism','Rabies','Laminitis'],'Tetanus causes rigid paralysis. Botulism causes limp, flaccid paralysis.','stiff = rígido'] },
{ n:'Botulism', t:'bacteria', line:'Limp, flaccid weakness and a weak tongue. The opposite of tetanus.', q:
  ['LA','Which finding points to botulism rather than tetanus?','A limp, weak tongue',['A stiff “sawhorse” stance','A locked jaw','Muscle spasms after noise'],'Botulinum toxin blocks acetylcholine release, so muscles go slack.','limp = flácido'] },
{ n:'Erysipelas', t:'bacteria', line:'Diamond-shaped skin lesions in pigs. Penicillin. Can infect your hands.', q:
  ['LA','A pig has a fever and raised, diamond-shaped red skin lesions. What is the treatment of choice?','Penicillin',['Ivermectin','Furosemide','Vitamin E'],'Erysipelothrix rhusiopathiae is very sensitive to penicillin.','raised = en relieve'] },
{ n:'Moraxella bovis', t:'bacteria', line:'Pinkeye: summer, flies, a central corneal ulcer. Oxytetracycline.', q:
  ['LA','Cattle in summer have tearing and a central corneal ulcer. Which insect helps spread the disease?','Face flies',['Mosquitoes','Fleas','Lice'],'Infectious bovine keratoconjunctivitis is spread by face flies. Fly control is part of treatment.','pinkeye = queratoconjuntivitis'] },
{ n:'Johne’s disease', t:'bacteria', line:'Adult cow, chronic diarrhea, still eating. Protect the calves, cull the shedders.', q:
  ['LA','A 5-year-old cow loses weight with chronic diarrhea but eats well. What is most likely?','Johne’s disease',['Milk fever','Hardware disease','Ketosis'],'Calves are infected by manure early in life, and signs show years later.','manure = estiércol'] },
{ n:'E. coli K99', t:'bacteria', line:'Watery diarrhea in calves under 5 days old. Fluids and colostrum.', q:
  ['LA','A 3-day-old calf has profuse watery diarrhea. Which cause fits its age best?','Enterotoxigenic E. coli (K99)',['Coccidia','Johne’s disease','Cryptosporidium'],'K99 strains can only attach in the first days of life. Cryptosporidium usually comes at 1–3 weeks.','scours = diarrea'] },
{ n:'Chlamydia psittaci', t:'bacteria', line:'Sick parrot, sick owner. Doxycycline for 45 days.', q:
  ['PU','A cockatiel has green droppings, and its owner has pneumonia. How long is the bird’s doxycycline course?','45 days',['5 days','10 days','6 months'],'Long treatment is needed to clear the carrier state. The owner needs a physician.','droppings = excrementos'] },
{ n:'Strep suis', t:'bacteria', line:'Meningitis in weaned pigs. In people it can cause deafness.', q:
  ['LA','Weaned piglets are paddling, with a fever and swollen joints. What is the likely cause?','Streptococcus suis',['Edema disease','Pseudorabies','Swine dysentery'],'It causes meningitis and polyarthritis in nursery pigs. It is zoonotic, so wear gloves.','paddling = pedaleo'] },
{ n:'Listeria', t:'bacteria', line:'Poor silage, circling, one side of the face drooping. High-dose penicillin.', q:
  ['LA','Which feed is the classic source of listeriosis in sheep and cattle?','Spoiled silage',['Fresh pasture','Dry corn','Mineral blocks'],'Listeria grows in poorly fermented silage with a high pH.','spoiled = dañado'] },
{ n:'Ringworm', t:'fungus', line:'Microsporum canis: round bald patches in kittens. Zoonotic. Culture or PCR.', q:
  ['SA','Which test best confirms feline dermatophytosis?','Fungal culture or PCR',['Wood’s lamp alone','Skin biopsy for mites','Fecal flotation'],'Not every strain of Microsporum canis glows under a Wood’s lamp, so a negative lamp does not rule it out.','bald = sin pelo'] },
{ n:'Blastomyces', t:'fungus', line:'Dogs near lakes in Ontario and Manitoba: lungs, eyes and skin. Itraconazole.', q:
  ['SA','A dog from Northwestern Ontario has pneumonia, uveitis and draining skin lesions. What is likely?','Blastomycosis',['Lyme disease','Kennel cough','Atopy'],'Look for broad-based budding yeast. Treat with itraconazole.','budding = en gemación'] },
{ n:'Aspergillus', t:'fungus', line:'Nosebleeds in long-nosed dogs. In horses, guttural pouch mycosis.', q:
  ['LA','A horse has repeated heavy nosebleeds at rest. Which fungal disease is the big worry?','Guttural pouch mycosis',['Ringworm','Sporotrichosis','Thrush'],'Aspergillus erodes the internal carotid artery. A bleed can be fatal.','nosebleed = epistaxis'] },
{ n:'Haemonchus', t:'worm', line:'Barber pole worm: pale sheep with bottle jaw and normal manure. FAMACHA.', q:
  ['LA','Sheep have pale eyelids and swelling under the jaw, but no diarrhea. Which parasite is likely?','Haemonchus contortus',['Cryptosporidium','Eimeria','Trichuris'],'It sucks blood, so you see anemia and low protein instead of diarrhea.','bottle jaw = edema submandibular'] },
{ n:'Heartworm', t:'worm', line:'Dirofilaria immitis: mosquitoes. Doxycycline first, then melarsomine and strict rest.', q:
  ['SA','What is the most important instruction for owners during heartworm treatment?','Strict exercise restriction',['Daily long runs','A high-fat diet','Weekly baths'],'Dying worms cause pulmonary thromboembolism, and exercise makes it worse.','rest = reposo'] },
{ n:'Fox tapeworm', t:'worm', line:'Echinococcus multilocularis: dogs that eat rodents. Dangerous to people. Praziquantel.', q:
  ['PU','Which drug treats Echinococcus tapeworms in dogs?','Praziquantel',['Ivermectin','Pyrantel','Doxycycline'],'Dogs get it from eating infected rodents and can pass eggs to people.','tapeworm = tenia'] },
{ n:'Toxocara', t:'worm', line:'Roundworm of puppies, passed before birth. Deworm from 2 weeks of age.', q:
  ['PU','At what age should puppies start routine deworming for roundworms?','2 weeks',['12 weeks','6 months','1 year'],'Toxocara canis crosses the placenta, so pups are born infected. It is also a risk to children.','roundworm = ascáride'] },
{ n:'Blacklegged tick', t:'tick', line:'Ixodes scapularis carries Lyme disease and Anaplasma. Check dogs daily.', q:
  ['SA','A dog in Nova Scotia has shifting leg lameness, a fever and tick exposure. What is likely?','Lyme disease',['Hip dysplasia','Osteosarcoma','Panosteitis'],'Borrelia burgdorferi is carried by the blacklegged tick. Doxycycline is the usual treatment.','lameness = cojera'] },
{ n:'Sarcoptes mite', t:'tick', line:'Fierce itch, crusted ear edges. Zoonotic. Treat even if scrapes are negative.', q:
  ['SA','Which test in the exam room suggests sarcoptic mange?','Ear-margin scratch reflex',['Cranial drawer test','Schirmer tear test','Ortolani sign'],'Rubbing the ear edge makes the dog scratch with its hind leg.','itch = picazón'] },
{ n:'Cryptosporidium', t:'protozoa', line:'Diarrhea in calves 1–3 weeks old. Zoonotic, and bleach does not kill it.', q:
  ['PU','A veterinary student gets diarrhea after treating 2-week-old calves. Which agent is likely?','Cryptosporidium parvum',['E. coli K99','Mycoplasma bovis','Eimeria'],'It is zoonotic, and its oocysts resist common disinfectants.','calves = terneros'] },
{ n:'Giardia', t:'protozoa', line:'Soft, fatty stools in young dogs. Fecal antigen test. Fenbendazole.', q:
  ['SA','Which drug is a common first choice for giardiasis in dogs?','Fenbendazole',['Praziquantel','Amoxicillin','Pyrantel'],'Fenbendazole is given for 3–5 days. Bathe the dog to remove cysts from its coat.','stools = heces'] },
{ n:'Eimeria', t:'protozoa', line:'Coccidiosis: bloody diarrhea in chicks, lambs and calves. Keep bedding dry.', q:
  ['LA','Chicks on wet litter have bloody droppings. Which disease is most likely?','Coccidiosis',['Marek’s disease','Fowl pox','Botulism'],'Eimeria oocysts need moisture to become infective, so dry litter is good control.','litter = cama'] },
{ n:'Toxoplasma', t:'protozoa', line:'Cats shed oocysts, sheep abort. Pregnant people should avoid litter boxes.', q:
  ['PU','Which animal is the definitive host of Toxoplasma gondii?','Cat',['Dog','Sheep','Pig'],'Only cats shed oocysts. Scoop litter every day, before the oocysts become infective.','to shed = eliminar'] },
{ n:'EPM protozoan', t:'protozoa', line:'Sarcocystis neurona from opossums. Uneven weakness and muscle loss in horses.', q:
  ['LA','Which clue points to EPM in a horse?','Asymmetric ataxia with muscle wasting',['A symmetric “sawhorse” stance','Fever with swollen lymph nodes','Bilateral nasal discharge'],'The parasite makes scattered lesions in the spinal cord, so the signs are uneven.','wasting = atrofia'] },
{ n:'Babesia', t:'protozoa', line:'Lives in red cells and bursts them: anemia and dark urine.', q:
  ['PA','Which finding on a blood smear suggests babesiosis?','Pear-shaped bodies inside red cells',['Spherocytes only','Morulae in neutrophils','Heinz bodies'],'Morulae in neutrophils suggest Anaplasma. Spherocytes suggest immune-mediated hemolysis.','smear = frotis'] },
];
