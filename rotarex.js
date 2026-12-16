/* EDP Reports - Commissioning Report per project (Rotarex Ground, Gibel France …).
   The page sets window.CR_PROJECT (key, project name, layout plan, template version); defaults = Rotarex Ground.
   Follows the EDP Commissioning_Report_ENG template: general data, plant description, protections,
   checks on components, photographic documentation, test results and equipment overview. */
(() => {
  'use strict';
  const { t, esc, today, uid, toast } = EDP;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const P = Object.assign({ key: 'edp-rotarex', project: 'Rotarex Ground', plan: 'assets/rotarex-plan.jpg', instType: 'ground', template: 1 }, window.CR_PROJECT || {});
  const KEY = P.key;
  const PLAN = P.plan; /* fixed layout plan of the project, or null: then the user adds one */
  const LI = () => ({ en: 0, nl: 1, fr: 2 }[I18N.lang] ?? 0);

  /* ---------- Texts [EN, NL, FR] ---------- */
  const L = {
    title: ['COMMISSIONING REPORT', 'COMMISSIONINGRAPPORT', 'RAPPORT DE MISE EN SERVICE'],
    tabProject: ['Project', 'Project', 'Projet'], tabPlant: ['Installation', 'Installatie', 'Installation'], tabProt: ['Protections', 'Beveiligingen', 'Protections'],
    tabChecks: ['Checks', 'Controles', 'Contrôles'], tabPhotos: ['Photos', 'Foto’s', 'Photos'], tabTests: ['Tests', 'Testen', 'Tests'], tabEquip: ['Equipment', 'Apparatuur', 'Équipements'],
    s1: ['1. General commissioning data', '1. Algemene commissioninggegevens', '1. Données générales de mise en service'],
    s11: ['1.1 Customer installation information', '1.1 Gegevens installatie klant', '1.1 Informations installation client'],
    s12: ['1.2 Participants', '1.2 Deelnemers', '1.2 Participants'],
    s13: ['1.3 Summary of the photovoltaic power plant', '1.3 Samenvatting PV-installatie', '1.3 Résumé de la centrale photovoltaïque'],
    s2: ['2. Description of the photovoltaic energy central', '2. Beschrijving van de PV-centrale', '2. Description de la centrale photovoltaïque'],
    s21: ['2.1 Final commissioning of the installation', '2.1 Eindcontrole van de installatie', '2.1 Réception finale de l’installation'],
    s22: ['2.2 Photovoltaic modules', '2.2 PV-modules', '2.2 Modules photovoltaïques'],
    s23: ['2.3 Characteristics of the modules in the installation', '2.3 Kenmerken van de modules in de installatie', '2.3 Caractéristiques des modules dans l’installation'],
    s25: ['2.5 Interconnection circuit breakers', '2.5 Koppelschakelaars', '2.5 Disjoncteurs d’interconnexion'],
    s251: ['2.5.1 Equipment of the cabinets', '2.5.1 Uitrusting van de kasten', '2.5.1 Équipement des armoires'],
    s3: ['3. Checks on UPAC components', '3. Controles op de componenten', '3. Contrôles des composants'],
    s310: ['3.10 Photographic documentation', '3.10 Fotodocumentatie', '3.10 Documentation photographique'],
    s4: ['4. Test results', '4. Testresultaten', '4. Résultats des tests'],
    s411: ['4.1 AC wiring insulation resistance test', '4.1 Isolatieweerstandstest AC-bekabeling', '4.1 Test de résistance d’isolement du câblage AC'],
    s42: ['4.2 DC testing of inverters', '4.2 DC-metingen per omvormer', '4.2 Tests DC des onduleurs'],
    s5: ['5. Overview of the photovoltaic power station', '5. Overzicht van de PV-centrale', '5. Aperçu de la centrale photovoltaïque'],
    s51: ['5.1 Inverters', '5.1 Omvormers', '5.1 Onduleurs'], s52: ['5.2 Modems, routers and hubs', '5.2 Modems, routers en hubs', '5.2 Modems, routeurs et hubs'],
    s52b: ['kWh counters', 'kWh-meters', 'Compteurs kWh'], s53: ['5.3 Dataloggers', '5.3 Dataloggers', '5.3 Enregistreurs de données'], s54: ['5.4 Interconnection protection', '5.4 Netbeveiliging', '5.4 Protection d’interconnexion'],
    plan: ['Layout – PV Array 1', 'Inplanting – PV Array 1', 'Implantation – PV Array 1'],
    planEdit: ['✏️ Mark on the layout', '✏️ Aanduiden op het plan', '✏️ Annoter le plan'], planReset: ['Original layout', 'Origineel plan', 'Plan d’origine'],
    overview: ['Overview picture', 'Overzichtsfoto', 'Photo d’ensemble'], addMap: ['🗺️ Satellite map', '🗺️ Satellietkaart', '🗺️ Carte satellite'],
    client: ['Client’s name', 'Naam klant', 'Nom du client'], street: ['Installation location – street & number', 'Adres installatie – straat & nummer', 'Lieu d’installation – rue & numéro'],
    city: ['Installation location – city', 'Adres installatie – gemeente', 'Lieu d’installation – ville'], country: ['Installation location – country', 'Adres installatie – land', 'Lieu d’installation – pays'],
    date: ['Commissioning date', 'Datum commissioning', 'Date de mise en service'], project: ['Internal project name', 'Interne projectnaam', 'Nom interne du projet'],
    repClient: ['Representative of the client', 'Vertegenwoordiger klant', 'Représentant du client'], pm: ['EDP project manager', 'EDP-projectmanager', 'Chef de projet EDP'],
    cm: ['EDP commissioning manager', 'EDP-commissioningmanager', 'Responsable mise en service EDP'], installer: ['Company responsible for the installation', 'Installatiebedrijf', 'Société responsable de l’installation'],
    installerResp: ['Responsible for commissioning (installer)', 'Verantwoordelijke commissioning (installateur)', 'Responsable mise en service (installateur)'],
    pDc: ['Installed power DC [kWp]', 'Geïnstalleerd vermogen DC [kWp]', 'Puissance installée DC [kWc]'], pAc: ['Connected power AC [kVA]', 'Aansluitvermogen AC [kVA]', 'Puissance raccordée AC [kVA]'],
    injection: ['Injection into the public electricity grid?', 'Injectie op het openbare net?', 'Injection sur le réseau public ?'], instType: ['Installation type', 'Type installatie', 'Type d’installation'],
    structType: ['Structure type', 'Type structuur', 'Type de structure'], fixType: ['Type of fixation', 'Type bevestiging', 'Type de fixation'],
    connLoc: ['Connection location', 'Aansluitpunt', 'Point de raccordement'], interType: ['Interconnection type (LV/MV)', 'Type aansluiting (LS/MS)', 'Type d’interconnexion (BT/MT)'],
    interV: ['Interconnection voltage level', 'Spanningsniveau aansluiting', 'Niveau de tension d’interconnexion'], nDecoup: ['Number of decoupling cabinets', 'Aantal ontkoppelingskasten', 'Nombre d’armoires de découplage'],
    access: ['Access to the site / roof', 'Toegang tot site / dak', 'Accès au site / toit'], height: ['Height of the roof (m)', 'Dakhoogte (m)', 'Hauteur du toit (m)'],
    soiling: ['Environment and soiling conditions', 'Omgeving en vervuiling', 'Environnement et salissures'], security: ['Existing security measures', 'Bestaande beveiligingsmaatregelen', 'Mesures de sécurité existantes'],
    sld: ['Single-line schemes present in the PV cabinet', 'Eendraadschema’s aanwezig in de PV-kast', 'Schémas unifilaires présents dans l’armoire PV'],
    designOk: ['Is the installation in accordance with the design?', 'Is de installatie conform het ontwerp?', 'L’installation est-elle conforme à la conception ?'],
    design: ['Is the installation in accordance with the design?', 'Is de installatie conform het ontwerp?', 'L’installation est-elle conforme à la conception ?'],
    designNote: ['Deviations from the design', 'Afwijkingen t.o.v. het ontwerp', 'Écarts par rapport à la conception'],
    mBrand: ['Module brand', 'Merk module', 'Marque du module'], mType: ['Module type', 'Type module', 'Type de module'], mPower: ['Rated maximum power [Wp]', 'Nominaal vermogen [Wp]', 'Puissance nominale [Wc]'],
    mTech: ['Module technology type', 'Moduletechnologie', 'Technologie du module'], mCount: ['Number of modules', 'Aantal modules', 'Nombre de modules'],
    vmp: ['Maximum power voltage Vmp [V]', 'Spanning bij max. vermogen Vmp [V]', 'Tension à puissance max. Vmp [V]'], imp: ['Maximum power current Imp [A]', 'Stroom bij max. vermogen Imp [A]', 'Courant à puissance max. Imp [A]'],
    voc: ['Open circuit voltage Voc [V]', 'Nullastspanning Voc [V]', 'Tension en circuit ouvert Voc [V]'], isc: ['Short circuit current Isc [A]', 'Kortsluitstroom Isc [A]', 'Courant de court-circuit Isc [A]'],
    dims: ['Dimensions of the module [H × W × T]', 'Afmetingen module [H × B × D]', 'Dimensions du module [H × L × É]'], cable: ['Module DC cable length [mm]', 'Lengte DC-kabel module [mm]', 'Longueur câble DC module [mm]'],
    area: ['Installation area', 'Installatiezone', 'Zone d’installation'], orient: ['Orientation (°)', 'Oriëntatie (°)', 'Orientation (°)'], incl: ['Inclination (°)', 'Helling (°)', 'Inclinaison (°)'],
    ident: ['Identification', 'Identificatie', 'Identification'], brand: ['Brand', 'Merk', 'Marque'], type: ['Type', 'Type', 'Type'], maxI: ['Maximum current [A]', 'Maximale stroom [A]', 'Courant maximal [A]'],
    calib: ['Calibration', 'Instelling', 'Réglage'], icc: ['Icc [kA]', 'Icc [kA]', 'Icc [kA]'], cbLoc: ['Circuit breaker location', 'Locatie schakelaar', 'Emplacement du disjoncteur'],
    cabId: ['Cabinet identification', 'Identificatie kast', 'Identification de l’armoire'], model: ['Model', 'Model', 'Modèle'], protType: ['Protection type (fuse / circuit breaker)', 'Type beveiliging (zekering / automaat)', 'Type de protection (fusible / disjoncteur)'],
    comments: ['Comments', 'Opmerkingen', 'Commentaires'], eq_backup: ['Back-up circuit breaker', 'Back-up schakelaar', 'Disjoncteur de secours'], eq_main: ['Main circuit breaker', 'Hoofdschakelaar', 'Disjoncteur principal'],
    eq_inv1: ['Inverter protection type I', 'Omvormerbeveiliging type I', 'Protection onduleur type I'], eq_inv2: ['Inverter protection type II', 'Omvormerbeveiliging type II', 'Protection onduleur type II'],
    c31: ['3.1 Photovoltaic modules', '3.1 PV-modules', '3.1 Modules photovoltaïques'], c32: ['3.2 Structures', '3.2 Structuren', '3.2 Structures'], c33: ['3.3 DC cable routing', '3.3 DC-kabeltracé', '3.3 Cheminement des câbles DC'],
    c34: ['3.4 DC cabling', '3.4 DC-bekabeling', '3.4 Câblage DC'], c35: ['3.5 AC cable routing', '3.5 AC-kabeltracé', '3.5 Cheminement des câbles AC'], c36: ['3.6 AC cabling', '3.6 AC-bekabeling', '3.6 Câblage AC'],
    c37: ['3.7 Inverters', '3.7 Omvormers', '3.7 Onduleurs'], c38: ['3.8 Electrical cabinet', '3.8 Elektrische kast', '3.8 Armoire électrique'], c39: ['3.9 Monitoring', '3.9 Monitoring', '3.9 Monitoring'],
    k_label: ['Labelling', 'Etikettering', 'Étiquetage'], k_align: ['Alignment', 'Uitlijning', 'Alignement'], k_clean: ['Cleaning', 'Reinheid', 'Propreté'], k_modules: ['Modules', 'Modules', 'Modules'],
    k_frames: ['Condition of the frames', 'Staat van de kaders', 'État des cadres'], k_clamps: ['Fixation of clamps & screws', 'Bevestiging klemmen & schroeven', 'Fixation des brides & vis'],
    k_equi: ['Equipotentialisation', 'Equipotentiaalverbinding', 'Équipotentialité'], k_oxid: ['Oxidation', 'Oxidatie', 'Oxydation'], k_orient: ['Orientation', 'Oriëntatie', 'Orientation'],
    k_incl: ['Inclination', 'Helling', 'Inclinaison'], k_fix: ['Fixation', 'Bevestiging', 'Fixation'], k_visual: ['Visual status', 'Visuele staat', 'État visuel'], k_ctype: ['Type of cable', 'Type kabel', 'Type de câble'],
    k_csect: ['Cable section', 'Kabelsectie', 'Section du câble'], k_trays: ['Laying of cable trays', 'Plaatsing kabelgoten', 'Pose des chemins de câbles'], k_crimpc: ['Crimping of connectors', 'Krimpen van connectoren', 'Sertissage des connecteurs'],
    k_conn: ['Type of connectors (brand + type)', 'Type connectoren (merk + type)', 'Type de connecteurs (marque + type)'], k_insul: ['Insulation test', 'Isolatietest', 'Test d’isolement'],
    k_crimpt: ['Crimping of terminals', 'Krimpen van kabelschoenen', 'Sertissage des cosses'], k_shrink: ['Fitting heat-shrink sleeves', 'Krimpkousen aangebracht', 'Pose des gaines thermorétractables'],
    k_uv: ['Cable UV-protective', 'Kabel UV-bestendig', 'Câble résistant aux UV'], k_halo: ['Cable halogen free', 'Kabel halogeenvrij', 'Câble sans halogène'], k_fixinv: ['Fixation inverter', 'Bevestiging omvormer', 'Fixation de l’onduleur'],
    k_dist: ['Distance from obstacles', 'Afstand tot obstakels', 'Distance des obstacles'], k_fans: ['Cooling fans', 'Koelventilatoren', 'Ventilateurs'], k_distinv: ['Distances between inverters', 'Afstand tussen omvormers', 'Distances entre onduleurs'],
    k_dcac: ['DC/AC cabling', 'DC/AC-bekabeling', 'Câblage DC/AC'], k_comm: ['Cabling communication', 'Communicatiebekabeling', 'Câblage de communication'], k_fixcab: ['Fixation cabinet', 'Bevestiging kast', 'Fixation de l’armoire'],
    k_ac: ['AC cabling', 'AC-bekabeling', 'Câblage AC'], k_logger: ['Data logger', 'Datalogger', 'Enregistreur de données'], k_scada: ['SCADA', 'SCADA', 'SCADA'], k_irr: ['Irradiation sensor(s)', 'Instralingssensor(en)', 'Capteur(s) d’irradiation'],
    k_platform: ['Communication with platform', 'Communicatie met platform', 'Communication avec la plateforme'],
    st_C: ['Conform', 'Conform', 'Conforme'], st_NC: ['Not conform', 'Niet conform', 'Non conforme'], st_NA: ['N/A', 'N.v.t.', 'N/A'], notChecked: ['Not checked', 'Niet gecontroleerd', 'Non contrôlé'],
    allConform: ['All conform', 'Alles conform', 'Tout conforme'], remark: ['Remark', 'Opmerking', 'Remarque'],
    ph_inter: ['Interconnection protection', 'Netbeveiliging', 'Protection d’interconnexion'], ph_backup: ['Back-up protection', 'Back-up beveiliging', 'Protection de secours'], ph_main: ['Main protection', 'Hoofdbeveiliging', 'Protection principale'],
    ph_inv: ['Inverter protection', 'Omvormerbeveiliging', 'Protection onduleur'], ph_modg: ['Modules general', 'Modules algemeen', 'Modules – vue générale'], ph_modd: ['Modules detail', 'Modules detail', 'Modules – détail'],
    ph_impl: ['Implantation of modules', 'Inplanting modules', 'Implantation des modules'], ph_mountg: ['Mounting system general', 'Montagesysteem algemeen', 'Système de montage – vue générale'],
    ph_mountd: ['Mounting system detail', 'Montagesysteem detail', 'Système de montage – détail'], ph_ballast: ['Ballasting / foundations (if applicable)', 'Ballast / funderingen (indien van toepassing)', 'Lestage / fondations (le cas échéant)'],
    ph_dcr: ['DC cable routing', 'DC-kabeltracé', 'Cheminement câbles DC'], ph_dcc: ['DC cabling', 'DC-bekabeling', 'Câblage DC'], ph_acr: ['AC cable routing', 'AC-kabeltracé', 'Cheminement câbles AC'], ph_acc: ['AC cabling', 'AC-bekabeling', 'Câblage AC'],
    ph_inverters: ['Inverters', 'Omvormers', 'Onduleurs'], ph_invfix: ['Inverter fixation', 'Bevestiging omvormer', 'Fixation onduleur'], ph_decc: ['Decoupling cabinet (closed)', 'Ontkoppelingskast (gesloten)', 'Armoire de découplage (fermée)'],
    ph_deco: ['Decoupling cabinet (open)', 'Ontkoppelingskast (open)', 'Armoire de découplage (ouverte)'], ph_commun: ['Communication (logger, Teltonika …)', 'Communicatie (logger, Teltonika …)', 'Communication (logger, Teltonika …)'],
    ph_earthS: ['Earthing of structure', 'Aarding structuur', 'Mise à la terre de la structure'], ph_dilation: ['Dilation of structure', 'Uitzettingsvoegen structuur', 'Dilatation de la structure'],
    ph_fixmod: ['Fixation of modules', 'Bevestiging modules', 'Fixation des modules'], ph_dcrinv: ['DC cable routing inverters', 'DC-kabeltracé omvormers', 'Cheminement câbles DC onduleurs'],
    ph_earthinv: ['Earthing inverters', 'Aarding omvormers', 'Mise à la terre des onduleurs'], ph_commeq: ['Communication equipment', 'Communicatieapparatuur', 'Équipements de communication'],
    planGeneric: ['Layout plan', 'Inplantingsplan', 'Plan d’implantation'],
    planAdd: ['🖼️ Add layout plan / drawing', '🖼️ Inplantingsplan / tekening toevoegen', '🖼️ Ajouter plan / dessin'], planNone: ['No layout plan yet – add a drawing or screenshot of the plan.', 'Nog geen inplantingsplan – voeg een tekening of screenshot van het plan toe.', 'Pas encore de plan – ajoutez un dessin ou une capture du plan.'],
    ph_irr: ['Irradiation sensors', 'Instralingssensoren', 'Capteurs d’irradiation'], ph_cablecom: ['Cabling communication', 'Communicatiebekabeling', 'Câblage de communication'], ph_other: ['Other', 'Andere', 'Autres'],
    installation: ['Installation / circuit', 'Installatie / kring', 'Installation / circuit'], testV: ['Test voltage [V]', 'Testspanning [V]', 'Tension d’essai [V]'], dur: ['Duration of the test [s]', 'Duur van de test [s]', 'Durée du test [s]'],
    res: ['Resistance [GΩ]', 'Weerstand [GΩ]', 'Résistance [GΩ]'], conductors: ['Conductors', 'Geleiders', 'Conducteurs'],
    invId: ['Inverter', 'Omvormer', 'Onduleur'], serial: ['Serial no.', 'Serienr.', 'N° de série'], ratedKw: ['Rated power [kW]', 'Nominaal vermogen [kW]', 'Puissance nominale [kW]'], nStrings: ['Nº strings', 'Aantal strings', 'Nb strings'],
    address: ['Address', 'Adres', 'Adresse'], sim: ['Nº SIM GSM', 'SIM-nr. GSM', 'N° SIM GSM'], ipPub: ['IP public', 'Publiek IP', 'IP publique'], ipLoc: ['IP local', 'Lokaal IP', 'IP locale'],
    nDev: ['Number of devices connected', 'Aantal aangesloten toestellen', 'Nombre d’appareils connectés'], ip: ['IP', 'IP', 'IP'], userpass: ['Username and password', 'Gebruikersnaam en wachtwoord', 'Utilisateur et mot de passe'],
    string: ['String', 'String', 'String'], mppt: ['MPPT', 'MPPT', 'MPPT'], modPerString: ['Nº modules', 'Aantal modules', 'Nb modules'], vocM: ['Voc [V]', 'Voc [V]', 'Voc [V]'], iscM: ['Isc [A]', 'Isc [A]', 'Isc [A]'],
    riso: ['R insulation [MΩ]', 'R isolatie [MΩ]', 'R isolement [MΩ]'], addRow: ['+ Add', '+ Toevoegen', '+ Ajouter'], addInv: ['+ Inverter', '+ Omvormer', '+ Onduleur'], addString: ['+ String', '+ String', '+ String'],
    delRow: ['Remove', 'Verwijderen', 'Supprimer'],
    titleMeas: ['MEASUREMENT REPORT', 'MEETRAPPORT', 'RAPPORT DE MESURES'], s1m: ['1. General data', '1. Algemene gegevens', '1. Données générales'],
    s11m: ['Project and installation', 'Project en installatie', 'Projet et installation'], measBy: ['Measured by', 'Gemeten door', 'Mesuré par'], measDate: ['Date of measurement', 'Datum meting', 'Date de mesure'],
    mInfo: ['Modules / structure', 'Modules / structuur', 'Modules / structure'],
    measPdfTitle2: ['2. Measurements (ISO 2859-1)', '2. Metingen (ISO 2859-1)', '2. Mesures (ISO 2859-1)'],
    tabMeas: ['Measurements', 'Metingen', 'Mesures'], measTitle: ['Measurements with photos (ISO 2859-1)', 'Metingen met foto’s (ISO 2859-1)', 'Mesures avec photos (ISO 2859-1)'],
    measIntro: ['Per measuring point: type the measured value and take a photo with the tape measure. The sample size follows ISO 2859-1; the point stays red until enough measurements are made.', 'Per meetpunt: typ de gemeten waarde en neem een foto met de meetlat. De steekproef volgt ISO 2859-1; het punt blijft rood tot er genoeg metingen zijn.', 'Par point de mesure : tapez la valeur mesurée et prenez une photo avec le mètre. L’échantillon suit l’ISO 2859-1 ; le point reste rouge tant qu’il n’y a pas assez de mesures.'],
    measRef: ['Measuring rod (calepinage page 03) – all dimensions in mm', 'Meetlat / pige (calepinage blad 03) – alle maten in mm', 'Pige (calepinage page 03) – toutes les cotes en mm'],
    measLevel: ['ISO 2859-1 inspection level', 'Inspectieniveau ISO 2859-1', 'Niveau de contrôle ISO 2859-1'], measLevelN: ['Level {l}', 'Niveau {l}', 'Niveau {l}'],
    measEditPoints: ['✏️ Edit measuring points', '✏️ Meetpunten bewerken', '✏️ Modifier les points'],
    measNominal: ['Nominal', 'Nominaal', 'Nominal'], measTol: ['Tolerance ±', 'Tolerantie ±', 'Tolérance ±'], measUnit: ['Unit', 'Eenheid', 'Unité'], measLot: ['Lot', 'Lot', 'Lot'], measLotCustom: ['custom', 'eigen', 'personnalisé'],
    measSample: ['Sample ISO 2859-1 (level {l}): {s} of {n} {lot}', 'Steekproef ISO 2859-1 (niveau {l}): {s} van {n} {lot}', 'Échantillon ISO 2859-1 (niveau {l}) : {s} sur {n} {lot}'],
    measBusy: ['Measured: {c} of {s} – sample not reached yet', 'Gemeten: {c} van {s} – steekproef nog niet behaald', 'Mesuré : {c} sur {s} – échantillon pas encore atteint'],
    measDone: ['✓ Measured: {c} of {s} – sample reached', '✓ Gemeten: {c} van {s} – steekproef behaald', '✓ Mesuré : {c} sur {s} – échantillon atteint'],
    measBad: ['{b} out of tolerance', '{b} buiten tolerantie', '{b} hors tolérance'],
    measValue: ['Measured value ({u})', 'Gemeten waarde ({u})', 'Valeur mesurée ({u})'], measValueH: ['Value ({u})', 'Waarde ({u})', 'Valeur ({u})'], measNoPhoto: ['Add without photo', 'Toevoegen zonder foto', 'Ajouter sans photo'],
    measWhere: ['Location (row / column)', 'Plaats (rij / kolom)', 'Emplacement (rangée / colonne)'], measShowAll: ['Show all {n} measurements', 'Alle {n} metingen tonen', 'Afficher les {n} mesures'],
    measPdfTitle: ['6. Measurements (ISO 2859-1)', '6. Metingen (ISO 2859-1)', '6. Mesures (ISO 2859-1)'], measPdfLevel: ['Sampling ISO 2859-1, general inspection level {l}, normal inspection', 'Steekproef ISO 2859-1, algemeen inspectieniveau {l}, normale keuring', 'Échantillonnage ISO 2859-1, niveau de contrôle général {l}, contrôle normal'],
    measPdfPhotos: ['Measurement photos in the PDF', 'Foto’s van metingen in de PDF', 'Photos des mesures dans le PDF'],
    measPh_all: ['All (small)', 'Alle (klein)', 'Toutes (petites)'], measPh_nok: ['Only out of tolerance', 'Alleen buiten tolerantie', 'Seulement hors tolérance'], measPh_none: ['None (table only)', 'Geen (alleen tabel)', 'Aucune (tableau seul)'],
    measPoint: ['Measuring point', 'Meetpunt', 'Point de mesure'], measSampleH: ['Sample', 'Steekproef', 'Échantillon'], measCount: ['Measured', 'Gemeten', 'Mesuré'], measMean: ['Mean', 'Gemiddeld', 'Moyenne'],
    measOut: ['Out of tol.', 'Buiten tol.', 'Hors tol.'], measResult: ['Result', 'Resultaat', 'Résultat'], measDev: ['Deviation', 'Afwijking', 'Écart'],
    measResOk: ['OK', 'OK', 'OK'], measResBad: ['Not OK', 'Niet OK', 'Non OK'], measResOpen: ['Sample not reached', 'Steekproef niet behaald', 'Échantillon non atteint'],
    editList: ['✏️ Edit list', '✏️ Lijst bewerken', '✏️ Modifier la liste'], editDone: ['✓ Done', '✓ Klaar', '✓ Terminé'],
    addItem: ['+ Add item', '+ Item toevoegen', '+ Ajouter un élément'], newItem: ['New item', 'Nieuw item', 'Nouvel élément'],
    confirmDelData: ['This item already has data or photos. Remove it anyway?', 'Dit item heeft al gegevens of foto’s. Toch verwijderen?', 'Cet élément contient déjà des données ou photos. Supprimer quand même ?'], confirmDel: ['Remove this item?', 'Dit item verwijderen?', 'Supprimer cet élément ?'],
    confirmNew: ['Start a new commissioning report? All entered data and photos are cleared.', 'Nieuw commissioningrapport starten? Alle ingevulde gegevens en foto’s worden gewist.', 'Démarrer un nouveau rapport ? Toutes les données et photos sont effacées.'],
    caption: ['Description', 'Beschrijving', 'Description'], none: ['—', '—', '—'], yes: ['Yes', 'Ja', 'Oui'], no: ['No', 'Nee', 'Non'],
    o_roof: ['Roof', 'Dak', 'Toit'], o_carport: ['Carport', 'Carport', 'Carport'], o_ground: ['Ground', 'Grond', 'Sol'], o_south: ['South', 'Zuid', 'Sud'], o_ew: ['East/West', 'Oost/West', 'Est/Ouest'],
    o_ballast: ['Ballasted', 'Geballast', 'Lesté'], o_mech: ['Mechanically fixed', 'Mechanisch bevestigd', 'Fixé mécaniquement'], o_screws: ['Ground screws', 'Schroefpalen', 'Pieux vissés'], o_rammed: ['Rammed piles', 'Geheide palen', 'Pieux battus'],
    o_mono: ['Monocrystalline', 'Monokristallijn', 'Monocristallin'], o_poly: ['Polycrystalline', 'Polykristallijn', 'Polycristallin'], o_thin: ['Thin film', 'Dunne film', 'Couche mince'],
    o_lv: ['LV', 'LS', 'BT'], o_mv: ['MV', 'MS', 'MT'], o_fuse: ['Fuse', 'Zekering', 'Fusible'], o_cb: ['Circuit breaker', 'Automaat', 'Disjoncteur'], o_other: ['Other', 'Andere', 'Autre']
  };
  const tx = (k, v) => { const s = L[k] ? (L[k][LI()] || L[k][0]) : t(k, v); return v ? s.replace(/\{(\w+)\}/g, (m, a) => (a in v ? v[a] : m)) : s; };

  /* ---------- Checklists (3.1–3.9) ---------- */
  const CHECKS = [
    ['c31', ['k_label', 'k_align', 'k_clean', 'k_modules', 'k_frames', 'k_clamps', 'k_equi']],
    ['c32', ['k_oxid', 'k_align', 'k_orient', 'k_incl', 'k_fix', 'k_clean', 'k_equi']],
    ['c33', ['k_oxid', 'k_align', 'k_visual', 'k_fix', 'k_clean', 'k_equi']],
    ['c34', ['k_ctype', 'k_csect', 'k_label', 'k_trays', 'k_crimpc', 'k_conn', 'k_insul']],
    ['c35', ['k_oxid', 'k_align', 'k_visual', 'k_fix', 'k_clean', 'k_equi']],
    ['c36', ['k_ctype', 'k_csect', 'k_label', 'k_trays', 'k_crimpt', 'k_shrink', 'k_insul', 'k_uv', 'k_halo']],
    ['c37', ['k_label', 'k_fixinv', 'k_dist', 'k_fans', 'k_distinv', 'k_dcac', 'k_comm', 'k_equi']],
    ['c38', ['k_label', 'k_fixcab', 'k_dist', 'k_fans', 'k_ac', 'k_comm', 'k_equi', 'k_visual']],
    ['c39', ['k_logger', 'k_scada', 'k_irr', 'k_label', 'k_ac', 'k_comm', 'k_platform']]
  ];
  const PHOTO_DOC_V1 = ['ph_inter', 'ph_backup', 'ph_main', 'ph_inv', 'ph_modg', 'ph_modd', 'ph_impl', 'ph_mountg', 'ph_mountd', 'ph_ballast', 'ph_dcr', 'ph_dcc', 'ph_acr', 'ph_acc', 'ph_inverters', 'ph_invfix', 'ph_decc', 'ph_deco', 'ph_commun', 'ph_irr', 'ph_cablecom', 'ph_other'];
  /* template version 2 (Gibel France): extra photo subjects for earthing, dilation and module fixation */
  const PHOTO_DOC_V2 = ['ph_inter', 'ph_backup', 'ph_main', 'ph_inv', 'ph_modg', 'ph_modd', 'ph_impl', 'ph_mountg', 'ph_mountd', 'ph_earthS', 'ph_dilation', 'ph_fixmod', 'ph_ballast', 'ph_dcr', 'ph_dcc', 'ph_acr', 'ph_inverters', 'ph_invfix', 'ph_dcrinv', 'ph_earthinv', 'ph_decc', 'ph_deco', 'ph_commeq', 'ph_irr', 'ph_other'];
  const PHOTO_DOC = P.template === 2 ? PHOTO_DOC_V2 : PHOTO_DOC_V1;
  const CONDUCTORS = ['L1-PE', 'L2-PE', 'L3-PE', 'L1-L2', 'L1-L3', 'L2-L3'];

  /* Repeating tables: columns [key, label, inputmode] */
  const TABLES = {
    areas: { head: 's23', cols: [['area', 'area'], ['n', 'mCount', 'numeric'], ['orient', 'orient', 'decimal'], ['incl', 'incl', 'decimal']], add: () => ({}) },
    breakers: { head: 's25', cols: [['id', 'ident'], ['brand', 'brand'], ['type', 'type'], ['maxI', 'maxI', 'decimal'], ['calib', 'calib'], ['icc', 'icc', 'decimal'], ['loc', 'cbLoc']], add: () => ({}) },
    inverters: { head: 's51', cols: [['id', 'invId'], ['brand', 'brand'], ['model', 'model'], ['serial', 'serial'], ['kw', 'ratedKw', 'decimal'], ['strings', 'nStrings', 'numeric'], ['addr', 'address']], add: a => ({ id: `${tx('invId')} ${a.length + 1}` }) },
    routers: { head: 's52', cols: [['id', 'ident'], ['brand', 'brand'], ['model', 'model'], ['serial', 'serial'], ['sim', 'sim'], ['ipPub', 'ipPub'], ['ipLoc', 'ipLoc'], ['nDev', 'nDev', 'numeric']], add: () => ({}) },
    counters: { head: 's52b', cols: [['id', 'ident'], ['brand', 'brand'], ['model', 'model'], ['serial', 'serial'], ['sim', 'sim'], ['ipPub', 'ipPub'], ['ipLoc', 'ipLoc']], add: a => ({ id: `kWh counter ${a.length + 1}` }) },
    loggers: { head: 's53', cols: [['id', 'ident'], ['brand', 'brand'], ['model', 'model'], ['serial', 'serial'], ['ip', 'ip'], ['sim', 'sim'], ['userpass', 'userpass']], add: () => ({ id: 'Data logger' }) },
    interprot: { head: 's54', cols: [['id', 'ident'], ['brand', 'brand'], ['model', 'model']], add: () => ({}) }
  };

  /* ---------- State ---------- */
  let state = null, logo = null, me = null, saveTimer = null, active = 'project';
  const blank = () => ({
    id: uid(),
    v: { project: P.project, date: today(), instType: P.instType || '', injection: 'yes', mTech: 'mono', designOk: '', ...(P.defaults || {}) },
    overview: [],
    areas: [{}, {}], breakers: [{}, {}],
    cabinets: [{ eq: 'eq_backup' }, { eq: 'eq_main' }, { eq: 'eq_inv1' }, { eq: 'eq_inv2' }],
    checks: Object.fromEntries(CHECKS.map(([s, keys]) => [s, keys.map(k => ({ k, st: '', note: '', photos: [] }))])),
    photoDoc: Object.fromEntries(PHOTO_DOC.map(k => [k, []])), photoSubjects: PHOTO_DOC.map(k => ({ id: k, k })),
    insulation: [{ name: '', v: '1000', d: '60', r: {} }],
    inverters: [{ id: `${tx('invId')} 1` }], routers: [{ id: 'Router', brand: 'Teltonika', model: 'RUT240' }],
    counters: [{ id: 'kWh counter 1' }, { id: 'kWh counter 2' }, { id: 'kWh counter 3' }], loggers: [{ id: 'Data logger' }], interprot: [{}],
    dc: [{ inv: `${tx('invId')} 1`, strings: [{ id: '1.1', mppt: '1' }, { id: '1.2', mppt: '1' }] }],
    notes: '',
    ...(P.measure ? { meas: { level: 'II', points: measPoints() } } : {})
  });
  const save = () => { clearTimeout(saveTimer); saveTimer = setTimeout(() => EDP.bigSave(KEY, state), 250); };
  const val = k => state.v[k] || '';

  /* ---------- Field rendering ---------- */
  const F = (k, o = {}) => ({ k, ...o });
  const CH = (k, opts, o = {}) => ({ k, type: 'choice', opts, ...o });
  const SECTIONS = [
    { id: 'project', tab: 'tabProject', items: [
      { overview: true },
      { head: 's11' }, F('client'), F('street'), F('city'), F('country'), F('date', { type: 'date' }), F('project', { req: true }),
      { head: 's12' }, F('repClient'), F('pm'), F('cm'), F('installer'), F('installerResp')] },
    { id: 'plant', tab: 'tabPlant', items: [
      { head: 's13' }, F('pDc', { mode: 'decimal' }), F('pAc', { mode: 'decimal' }), CH('injection', ['yes', 'no']), CH('instType', ['roof', 'carport', 'ground']),
      CH('structType', ['south', 'ew', 'other']), CH('fixType', ['ballast', 'mech', 'screws', 'rammed', 'other']), F('connLoc'), CH('interType', ['lv', 'mv']), F('interV'),
      F('nDecoup', { mode: 'numeric' }), F('access'), F('height', { mode: 'decimal', show: s => s.instType !== 'ground' }), F('soiling'), F('security'), CH('sld', ['yes', 'no']),
      { head: 's21' }, CH('designOk', ['yes', 'no']), F('designNote', { type: 'textarea', show: s => s.designOk === 'no' }),
      { head: 's22' }, F('mBrand'), F('mType'), F('mPower', { mode: 'decimal' }), CH('mTech', ['mono', 'poly', 'thin']), F('mCount', { mode: 'numeric' }),
      F('vmp', { mode: 'decimal' }), F('imp', { mode: 'decimal' }), F('voc', { mode: 'decimal' }), F('isc', { mode: 'decimal' }), F('dims'), F('cable', { mode: 'decimal', show: () => P.template !== 2 }),
      { table: 'areas' }] },
    { id: 'prot', tab: 'tabProt', items: [{ table: 'breakers' }, { cabinets: true }] },
    { id: 'checks', tab: 'tabChecks', items: [{ checks: true }] },
    { id: 'photos', tab: 'tabPhotos', items: [{ photoDoc: true }] },
    { id: 'tests', tab: 'tabTests', items: [{ insulation: true }, ...(P.template === 2 ? [] : [{ dc: true }])] /* template 2 (Gibel) has no DC string table */ },
    { id: 'equip', tab: 'tabEquip', items: [{ table: 'inverters' }, { table: 'routers' }, { table: 'counters' }, { table: 'loggers' }, { table: 'interprot' }, { head: 'comments' }, F('notes', { type: 'textarea', rows: 5, label: 'comments' })] }
  ];
  if (P.measure) SECTIONS.splice(SECTIONS.findIndex(x => x.id === 'photos') + 1, 0, { id: 'meas', tab: 'tabMeas', items: [{ measure: true }] });
  /* measurement-only report (ISOCAB): just the project data and the measurements */
  if (P.measureOnly) {
    SECTIONS.splice(0, SECTIONS.length,
      { id: 'project', tab: 'tabProject', items: [{ overview: true }, { head: 's11m' }, F('client'), F('street'), F('city'), F('country'), F('date', { type: 'date', label: 'measDate' }), F('project', { req: true }), F('cm', { label: 'measBy' }), F('mInfo', { label: 'mInfo' }), F('notes', { type: 'textarea', rows: 3, label: 'comments' })] },
      { id: 'meas', tab: 'tabMeas', items: [{ measure: true }] });
  }

  const label = it => tx(it.label || it.k);
  /* ---------- editable lists (✏️): rename, remove or add items where they apply ---------- */
  const nameOf = o => o.label || tx(o.k || o.eq);
  const editing = new Set();
  const editBtn = id => `<button type="button" class="link rx-edit" data-edit="${id}">${esc(editing.has(id) ? tx('editDone') : tx('editList'))}</button>`;
  const editRows = (id, items) => `<div class="rx-editlist" data-list="${id}">${items.map((o, i) => `<div class="rx-edititem"><span class="rx-num">${i + 1}</span><input data-li="${i}" value="${esc(nameOf(o))}"><button type="button" class="x rx-rm" data-li="${i}" title="${esc(tx('delRow'))}">🗑</button></div>`).join('')}
      <button type="button" class="btn secondary compact rx-addli">${esc(tx('addItem'))}</button></div>`;
  function listOf(id) {
    if (id === 'cab') return state.cabinets;
    if (id === 'photos') return state.photoSubjects;
    return state.checks[id.slice(7)];
  }
  const hasData = o => !!(o.st || o.note || (o.photos && o.photos.length) || (o.id && (state.photoDoc[o.id] || []).length) || o.brand || o.model || o.cab);
  const fieldHtml = it => {
    const v = it.k === 'notes' ? state.notes : val(it.k), lab = `<span class="sv-label">${esc(label(it))}${it.req ? ' *' : ''}</span>`;
    if (it.type === 'textarea') return `<label class="sv-field wide">${lab}<textarea rows="${it.rows || 3}" data-v="${it.k}">${esc(v)}</textarea></label>`;
    if (it.type === 'choice') return `<div class="sv-field wide">${lab}<div class="chips">${it.opts.map(o => `<button type="button" class="chip ${v === o ? 'on' : ''}" data-c="${it.k}" data-o="${o}">${esc(tx(L['o_' + o] ? 'o_' + o : o))}</button>`).join('')}</div></div>`;
    return `<label class="sv-field">${lab}<input type="${it.type || 'text'}" ${it.mode ? `inputmode="${it.mode}"` : ''} data-v="${it.k}" ${it.req ? 'id="projectField"' : ''} value="${esc(v)}"></label>`;
  };
  const photoStrip = (arr, path) => `<div class="rx-photos" data-ph="${path}">${EDP.photoPicker()}<div class="photos">${arr.map((p, i) => `<div class="photo" data-i="${i}"><img src="${p.data}" alt=""><button type="button" class="ed" title="${esc(t('drawEdit'))}">✏️</button><button type="button" class="x" title="${esc(t('removePhoto'))}">×</button><input value="${esc(p.caption || '')}" placeholder="${esc(tx('caption'))}"></div>`).join('')}</div></div>`;
  const getPath = path => path.split('.').reduce((o, k) => o[k], state);
  const tableHtml = name => {
    const T = TABLES[name], rows = state[name];
    return `<h3 class="sv-head">${esc(tx(T.head))}</h3><div class="rx-table" data-table="${name}">${rows.map((r, i) => `<div class="rx-row"><div class="rx-row-head"><strong>${esc(r[T.cols[0][0]] || tx(T.cols[0][1]) + ' ' + (i + 1))}</strong><button type="button" class="link rx-del" data-i="${i}">${esc(tx('delRow'))}</button></div>
      <div class="rx-grid">${T.cols.map(([k, lk, mode]) => `<label><span>${esc(tx(lk))}</span><input ${mode ? `inputmode="${mode}"` : ''} data-t="${name}" data-i="${i}" data-k="${k}" value="${esc(r[k] || '')}"></label>`).join('')}</div></div>`).join('')}
      <button type="button" class="btn secondary compact rx-add" data-add="${name}">${esc(tx('addRow'))}</button></div>`;
  };
  /* ---------- Measurements with photos (ISO 2859-1 sampling), when the project defines them (ISOCAB) ---------- */
  /* ISO 2859-1 sample size code letters for general inspection levels I, II, III, and sample size per letter */
  const ISO_LOTS = [[8, 'AAB'], [15, 'ABC'], [25, 'BCD'], [50, 'CDE'], [90, 'CEF'], [150, 'DFG'], [280, 'EGH'], [500, 'FHJ'], [1200, 'GJK'], [3200, 'HKL'], [10000, 'JLM'], [35000, 'KMN'], [150000, 'LNP'], [500000, 'MPQ'], [Infinity, 'NQR']];
  const ISO_N = { A: 2, B: 3, C: 5, D: 8, E: 13, F: 20, G: 32, H: 50, J: 80, K: 125, L: 200, M: 315, N: 500, P: 800, Q: 1250, R: 2000 };
  const isoSample = (lot, level) => { if (!lot) return 0; const row = ISO_LOTS.find(r => lot <= r[0]); return Math.min(lot, ISO_N[row[1]['I II III'.split(' ').indexOf(level)]] || 0); };
  const M = P.measure || null;
  const lotOf = p => typeof p.lot === 'number' ? p.lot : Number(p.lot) || (M && M.lots[p.lot] && M.lots[p.lot].n) || 0;
  const lotName = p => (M && M.lots[p.lot]) ? (M.lots[p.lot].label[LI()] || M.lots[p.lot].label[0]) : tx('measLotCustom');
  const pName = p => p.label || (p.cfg && M ? (M.points.find(c => c.id === p.cfg) || {}).label[LI()] : '') || '?';
  const need = p => isoSample(lotOf(p), state.meas.level);
  const num = v => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : null; };
  const okOf = (p, e) => { const v = num(e.v); return v === null ? null : Math.abs(v - num(p.nominal)) <= Math.abs(num(p.tol) || 0) + 1e-9; };
  const fmt = v => (Math.round(v * 10) / 10).toLocaleString(I18N.lang, { useGrouping: false, maximumFractionDigits: 1 });
  function measStats(p) {
    const vals = p.entries.map(e => num(e.v)).filter(v => v !== null), bad = p.entries.filter(e => okOf(p, e) === false).length, n = need(p);
    return { n: vals.length, need: n, bad, min: vals.length ? Math.min(...vals) : null, max: vals.length ? Math.max(...vals) : null, mean: vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null, done: vals.length >= n && n > 0 };
  }
  const measPoints = () => M.points.map(c => ({ id: c.id, cfg: c.id, nominal: c.nominal, unit: c.unit || 'mm', tol: c.tol, lot: c.lot, entries: [] }));
  let measEdit = false; const measOpen = {};
  function measureHtml() {
    const lv = state.meas.level;
    const head = `<h3 class="sv-head rx-check-head">${esc(tx('measTitle'))}<button type="button" class="link" id="measEditBtn">${esc(measEdit ? tx('editDone') : tx('measEditPoints'))}</button></h3>
      <p class="muted small">${esc(tx('measIntro'))}</p>
      ${M.ref ? `<div class="schema-box" id="measRef"><img src="${M.ref}" alt="${esc(tx('measRef'))}"></div><p class="muted small">${esc(tx('measRef'))}</p>` : ''}
      <div class="sv-field wide"><span class="sv-label">${esc(tx('measPdfPhotos'))}</span><div class="chips">${['all', 'nok', 'none'].map(o => `<button type="button" class="chip ${(state.meas.pdfPhotos || 'all') === o ? 'on' : ''}" data-pdfph="${o}">${esc(tx('measPh_' + o))}</button>`).join('')}</div></div>
      <div class="sv-field wide"><span class="sv-label">${esc(tx('measLevel'))}</span><div class="chips">${['I', 'II', 'III'].map(l => `<button type="button" class="chip ${lv === l ? 'on' : ''}" data-level="${l}">${esc(tx('measLevelN', { l }))}</button>`).join('')}</div></div>`;
    if (measEdit) return head + `<div class="meas-editlist">${state.meas.points.map((p, i) => `<div class="meas-edit"><div class="rx-edititem"><span class="rx-num">${i + 1}</span><input data-mp="${i}" data-k="label" value="${esc(pName(p))}"><button type="button" class="x rx-rm" data-mprm="${i}">🗑</button></div>
        <div class="rx-grid small"><label><span>${esc(tx('measNominal'))}</span><input inputmode="decimal" data-mp="${i}" data-k="nominal" value="${esc(p.nominal)}"></label><label><span>${esc(tx('measTol'))}</span><input inputmode="decimal" data-mp="${i}" data-k="tol" value="${esc(p.tol)}"></label>
        <label><span>${esc(tx('measUnit'))}</span><input data-mp="${i}" data-k="unit" value="${esc(p.unit)}"></label><label><span>${esc(tx('measLot'))}</span><select data-mp="${i}" data-k="lot">${Object.keys(M.lots).map(k => `<option value="${k}" ${p.lot === k ? 'selected' : ''}>${esc(M.lots[k].label[LI()])} (${M.lots[k].n})</option>`).join('')}</select></label></div></div>`).join('')}
        <button type="button" class="btn secondary compact" id="mpAdd">${esc(tx('addItem'))}</button></div>`;
    return head + state.meas.points.map((p, i) => {
      const s = measStats(p), open = measOpen[p.id], list = open ? p.entries : p.entries.slice(-3), off = p.entries.length - list.length;
      return `<div class="rx-row meas ${s.done ? (s.bad ? 'bad' : 'done') : ''}" data-meas="${i}">
        <div class="rx-row-head"><strong>${i + 1}. ${esc(pName(p))}</strong><span class="meas-nom">${esc(p.nominal)} ${esc(p.unit)} ± ${esc(p.tol)}</span></div>
        <div class="meas-sample">🔍 ${esc(tx('measSample', { s: s.need, n: lotOf(p), lot: lotName(p), l: lv }))}</div>
        <div class="meas-progress ${s.done ? (s.bad ? 'bad' : 'ok') : 'busy'}">${esc(tx(s.done ? 'measDone' : 'measBusy', { c: s.n, s: s.need }))}${s.bad ? ' · ' + esc(tx('measBad', { b: s.bad })) : ''}${s.n ? ` · min ${fmt(s.min)} / max ${fmt(s.max)}` : ''}</div>
        <div class="meas-add"><input inputmode="decimal" class="meas-val" placeholder="${esc(tx('measValue', { u: p.unit }))}" aria-label="${esc(tx('measValue', { u: p.unit }))}">
          <label class="btn compact" title="${esc(t('photoTake'))}">📷<input type="file" accept="image/*" capture="environment" class="meas-cam" hidden></label>
          <label class="btn secondary compact" title="${esc(t('photoDraw'))}">✏️<input type="file" accept="image/*" capture="environment" class="meas-draw" hidden></label>
          <label class="btn secondary compact" title="${esc(t('photoGallery'))}">🖼️<input type="file" accept="image/*" class="meas-gal" hidden></label>
          <button type="button" class="btn secondary compact meas-plus" title="${esc(tx('measNoPhoto'))}">＋</button></div>
        ${off > 0 ? `<button type="button" class="link meas-all">${esc(tx('measShowAll', { n: p.entries.length }))}</button>` : ''}
        <div class="meas-list">${list.map((e, k) => { const j = off + k, ok = okOf(p, e), d = num(e.v) === null ? null : num(e.v) - num(p.nominal);
          return `<div class="meas-entry ${ok === false ? 'nok' : ok ? 'ok' : ''}" data-e="${j}"><span class="meas-no">#${j + 1}</span>
            ${e.photos[0] ? `<img src="${e.photos[0].data}" alt="" class="meas-thumb">` : '<span class="meas-thumb none">—</span>'}
            <input inputmode="decimal" class="meas-ev" value="${esc(e.v)}" aria-label="#${j + 1}"><span class="meas-dev">${d === null ? '' : (d > 0 ? '+' : '') + fmt(d)}</span>
            <input class="meas-where" value="${esc(e.where || '')}" placeholder="${esc(tx('measWhere'))}"><button type="button" class="x meas-del" title="${esc(tx('delRow'))}">×</button></div>`; }).join('')}</div></div>`;
    }).join('');
  }
  async function addMeas(p, photos, box) {
    const inp = box.querySelector('.meas-val'); let v = inp.value.trim();
    if (!v) { v = prompt(tx('measValue', { u: p.unit })) || ''; v = v.trim(); }
    if (!v && !photos.length) return;
    p.entries.push({ id: uid(), v, where: '', photos: photos.map(d => ({ data: d })) }); save(); rerender();
    const nb = $(`[data-meas="${state.meas.points.indexOf(p)}"] .meas-val`); if (nb) nb.focus();
  }
  function bindMeasure() {
    const eb = $('#measEditBtn'); if (!eb) return;
    eb.onclick = () => { measEdit = !measEdit; rerender(); };
    $$('[data-pdfph]').forEach(b => b.onclick = () => { state.meas.pdfPhotos = b.dataset.pdfph; save(); rerender(); });
    $$('[data-level]').forEach(b => b.onclick = () => { state.meas.level = b.dataset.level; save(); rerender(); });
    const rf = $('#measRef'); if (rf) rf.onclick = () => window.open(M.ref, '_blank');
    $$('[data-mp]').forEach(el => el.oninput = el.onchange = () => { const p = state.meas.points[Number(el.dataset.mp)]; p[el.dataset.k] = el.dataset.k === 'lot' ? el.value : el.value; if (el.dataset.k === 'label') { p.label = el.value; } save(); });
    $$('[data-mprm]').forEach(b => b.onclick = () => { const i = Number(b.dataset.mprm), p = state.meas.points[i]; if (p.entries.length && !confirm(tx('confirmDelData'))) return; state.meas.points.splice(i, 1); save(); rerender(); });
    const ad = $('#mpAdd'); if (ad) ad.onclick = () => { state.meas.points.push({ id: 'u' + uid(), label: tx('newItem') + ' ' + (state.meas.points.length + 1), nominal: '', unit: 'mm', tol: '5', lot: Object.keys(M.lots)[0], entries: [] }); save(); rerender(); };
    $$('.rx-row.meas').forEach(box => {
      const p = state.meas.points[Number(box.dataset.meas)];
      const pick = async (input, draw) => {
        const f = [...input.files]; input.value = ''; if (!f.length) return;
        const ph = await EDP.readPhotos(f); let data = ph.map(x => x.data);
        if (draw && data[0]) { const d = await EDPTools.annotate(data[0], { tool: 'arrow' }); if (!d) return; data = [d]; }
        addMeas(p, data, box);
      };
      box.querySelector('.meas-cam').onchange = e => pick(e.target, false);
      box.querySelector('.meas-gal').onchange = e => pick(e.target, false);
      box.querySelector('.meas-draw').onchange = e => pick(e.target, true);
      box.querySelector('.meas-plus').onclick = () => addMeas(p, [], box);
      box.querySelector('.meas-val').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); addMeas(p, [], box); } };
      const al = box.querySelector('.meas-all'); if (al) al.onclick = () => { measOpen[p.id] = true; rerender(); };
      box.querySelectorAll('.meas-entry').forEach(row => {
        const e = p.entries[Number(row.dataset.e)];
        row.querySelector('.meas-ev').onchange = ev => { e.v = ev.target.value.trim(); save(); rerender(); };
        row.querySelector('.meas-where').oninput = ev => { e.where = ev.target.value; save(); };
        row.querySelector('.meas-del').onclick = () => { if (confirm(tx('confirmDel'))) { p.entries.splice(Number(row.dataset.e), 1); save(); rerender(); } };
        const th = row.querySelector('img.meas-thumb'); if (th) th.onclick = () => EDP.editPhoto(e.photos[0].data, d => { e.photos[0].data = d; save(); rerender(); });
      });
    });
  }

  function itemHtml(it) {
    const s = Object.assign({}, state.v);
    if (it.show && !it.show(s)) return '';
    if (it.head) return `<h3 class="sv-head">${esc(tx(it.head))}</h3>`;
    if (it.overview) { const base = state.planBase || PLAN; return `<div class="sv-overview"><h3 class="sv-head">${esc(tx(P.planLabel || (PLAN ? 'plan' : 'planGeneric')))}</h3>
        ${base || state.plan ? `<div class="schema-box" id="planBox"><img src="${state.plan || base}" alt="${esc(tx('plan'))}"></div>` : `<p class="muted small">${esc(tx('planNone'))}</p>`}
        <div class="photo-actions">${base || state.plan ? `<button type="button" class="btn compact" id="planEdit">${esc(tx('planEdit'))}</button>` : ''}
          ${PLAN ? '' : `<label class="btn secondary compact"><span>${esc(tx('planAdd'))}</span><input type="file" accept="image/*" id="planFile" hidden></label>`}
          ${state.plan && (PLAN || state.planBase) ? `<button type="button" class="btn secondary compact" id="planReset">${esc(tx('planReset'))}</button>` : ''}</div>
        ${P.measureOnly ? '' : `<h3 class="sv-head">${esc(tx('overview'))}</h3><div class="photo-actions"><button type="button" class="btn compact" id="mapBtn">${esc(tx('addMap'))}</button></div>${photoStrip(state.overview, 'overview')}`}</div>`; }
    if (it.table) return tableHtml(it.table);
    if (it.cabinets) return `<h3 class="sv-head rx-check-head">${esc(tx('s251'))}${editBtn('cab')}</h3>${editing.has('cab') ? editRows('cab', state.cabinets) : state.cabinets.map((c, i) => `<div class="rx-row"><div class="rx-row-head"><strong>${esc(nameOf(c))}</strong></div><div class="rx-grid">
        ${[['cab', 'cabId'], ...(String(c.eq).startsWith('eq_inv') || c.eq === 'custom' ? [['prot', 'protType']] : []), ['brand', 'brand'], ['model', 'model'], ['maxI', 'maxI', 'decimal']].map(([k, lk, mode]) => `<label><span>${esc(tx(lk))}</span><input ${mode ? `inputmode="${mode}"` : ''} data-cab="${i}" data-k="${k}" value="${esc(c[k] || '')}"></label>`).join('')}
        <label class="wide"><span>${esc(tx('comments'))}</span><textarea rows="2" data-cab="${i}" data-k="comment">${esc(c.comment || '')}</textarea></label></div></div>`).join('')}`;
    if (it.checks) return CHECKS.map(([sec, keys]) => `<h3 class="sv-head rx-check-head">${esc(tx(sec))}<span class="rx-head-btns">${editing.has('checks:' + sec) ? '' : `<button type="button" class="link rx-allc" data-sec="${sec}">${esc(tx('allConform'))}</button>`}${editBtn('checks:' + sec)}</span></h3>` + (editing.has('checks:' + sec) ? editRows('checks:' + sec, state.checks[sec]) : state.checks[sec].map((c, i) => `<div class="check ${c.st === 'NC' ? 'nok' : ''}" data-sec="${sec}" data-i="${i}">
        <div class="rowtop"><span class="title">${i + 1}. ${esc(nameOf(c))}</span></div>
        <div class="status">${['C', 'NC', 'NA'].map(v => `<button type="button" data-st="${v}" class="${c.st === v ? 'sel ' + (v === 'C' ? 'ok' : v === 'NC' ? 'nok' : 'na') : ''}">${esc(tx('st_' + v))}</button>`).join('')}</div>
        <textarea rows="2" placeholder="${esc(tx('remark'))}" data-note>${esc(c.note)}</textarea>${photoStrip(c.photos, `checks.${sec}.${i}.photos`)}</div>`).join(''))).join('');
    if (it.photoDoc) return `<h3 class="sv-head rx-check-head">${esc(tx('s310'))}${editBtn('photos')}</h3>` + (editing.has('photos') ? editRows('photos', state.photoSubjects) : state.photoSubjects.map(o => `<div class="rx-row"><div class="rx-row-head"><strong>${esc(nameOf(o))}</strong><small class="muted">${state.photoDoc[o.id].length || ''}</small></div>${photoStrip(state.photoDoc[o.id], `photoDoc.${o.id}`)}</div>`).join(''));
    if (it.insulation) return `<h3 class="sv-head">${esc(tx('s411'))}</h3>${state.insulation.map((b, i) => `<div class="rx-row"><div class="rx-row-head"><strong>${esc(b.name || tx('installation') + ' ' + (i + 1))}</strong><button type="button" class="link rx-del-ins" data-i="${i}">${esc(tx('delRow'))}</button></div>
        <div class="rx-grid"><label class="wide"><span>${esc(tx('installation'))}</span><input data-ins="${i}" data-k="name" value="${esc(b.name || '')}"></label>
        <label><span>${esc(tx('testV'))}</span><input inputmode="numeric" data-ins="${i}" data-k="v" value="${esc(b.v || '')}"></label><label><span>${esc(tx('dur'))}</span><input inputmode="numeric" data-ins="${i}" data-k="d" value="${esc(b.d || '')}"></label></div>
        <div class="rx-res"><span class="muted small">${esc(tx('res'))}</span><div class="rx-res-grid">${CONDUCTORS.map(cn => `<label><span>${cn}</span><input inputmode="decimal" data-ins="${i}" data-r="${cn}" value="${esc(b.r[cn] || '')}"></label>`).join('')}</div></div></div>`).join('')}
        <button type="button" class="btn secondary compact" id="addIns">${esc(tx('addRow'))}</button>`;
    if (it.measure) return measureHtml();
    if (it.dc) return `<h3 class="sv-head">${esc(tx('s42'))}</h3>${state.dc.map((inv, i) => `<div class="rx-row"><div class="rx-row-head"><input class="rx-inv-name" data-dc="${i}" value="${esc(inv.inv)}"><button type="button" class="link rx-del-inv" data-i="${i}">${esc(tx('delRow'))}</button></div>
        <div class="rx-strings">${inv.strings.map((s, j) => `<div class="rx-string"><div class="rx-string-id"><input data-dc="${i}" data-s="${j}" data-k="id" value="${esc(s.id)}" aria-label="${esc(tx('string'))}"><button type="button" class="x rx-del-str" data-dc="${i}" data-s="${j}">×</button></div>
          <div class="rx-grid small">${[['mppt', 'mppt', 'numeric'], ['n', 'modPerString', 'numeric'], ['voc', 'vocM', 'decimal'], ['isc', 'iscM', 'decimal'], ['orient', 'orient', 'decimal'], ['incl', 'incl', 'decimal'], ['riso', 'riso', 'decimal']].map(([k, lk, mode]) => `<label><span>${esc(tx(lk))}</span><input inputmode="${mode}" data-dc="${i}" data-s="${j}" data-k="${k}" value="${esc(s[k] || '')}"></label>`).join('')}</div></div>`).join('')}</div>
        <button type="button" class="btn secondary compact rx-add-str" data-dc="${i}">${esc(tx('addString'))}</button></div>`).join('')}
        <button type="button" class="btn secondary compact" id="addInv">${esc(tx('addInv'))}</button>`;
    return fieldHtml(it);
  }
  function renderTabs() {
    $('#tabs').innerHTML = SECTIONS.map(s => `<button class="tab ${s.id === active ? 'active' : ''}" data-tab="${s.id}">${esc(tx(s.tab))}</button>`).join('');
    $$('#tabs .tab').forEach(b => b.onclick = () => { active = b.dataset.tab; renderTabs(); renderPanel(); window.scrollTo(0, 0); });
  }
  const keep = fn => { const y = window.scrollY; fn(); window.scrollTo(0, y); };
  function renderPanel() {
    const sec = SECTIONS.find(s => s.id === active);
    $('#panels').innerHTML = `<section class="card sv"><h2>${esc(tx(sec.tab))}</h2><div class="sv-grid">${sec.items.map(itemHtml).join('')}</div></section>`;
    bind();
  }
  const rerender = () => keep(renderPanel);
  function bind() {
    if (P.measure) bindMeasure();
    $$('.rx-edit').forEach(b => b.onclick = () => { const id = b.dataset.edit; editing.has(id) ? editing.delete(id) : editing.add(id); rerender(); });
    $$('.rx-editlist').forEach(box => {
      const id = box.dataset.list, list = listOf(id);
      box.querySelectorAll('input[data-li]').forEach(inp => inp.oninput = () => {
        const o = list[Number(inp.dataset.li)], v = inp.value.trim(), orig = o.k || o.eq;
        if (v && (!orig || orig === 'custom' || v !== tx(orig))) o.label = v; else delete o.label; save();
      });
      box.querySelectorAll('.rx-rm').forEach(b => b.onclick = () => {
        const i = Number(b.dataset.li), o = list[i];
        if (hasData(o) && !confirm(tx('confirmDelData'))) return;
        list.splice(i, 1); if (id === 'photos') delete state.photoDoc[o.id]; save(); rerender();
      });
      box.querySelector('.rx-addli').onclick = () => {
        const label = tx('newItem') + ' ' + (list.length + 1);
        if (id === 'cab') list.push({ eq: 'custom', label });
        else if (id === 'photos') { const nid = 'u' + uid(); list.push({ id: nid, label }); state.photoDoc[nid] = []; }
        else list.push({ label, st: '', note: '', photos: [] });
        save(); rerender();
        const ins = $$(`.rx-editlist[data-list="${id}"] input[data-li]`); const last = ins[ins.length - 1]; if (last) { last.focus(); last.select(); }
      };
    });
    $$('[data-v]').forEach(el => el.oninput = el.onchange = () => { if (el.dataset.v === 'notes') state.notes = el.value; else state.v[el.dataset.v] = el.value; el.classList.remove('invalid'); save(); });
    $$('[data-c]').forEach(b => b.onclick = () => { const k = b.dataset.c; state.v[k] = state.v[k] === b.dataset.o ? '' : b.dataset.o; save(); rerender(); });
    $$('[data-t]').forEach(el => el.oninput = () => { state[el.dataset.t][Number(el.dataset.i)][el.dataset.k] = el.value; save(); });
    $$('.rx-table').forEach(tb => {
      const name = tb.dataset.table;
      tb.querySelectorAll('.rx-del').forEach(b => b.onclick = () => { if (confirm(tx('confirmDel'))) { state[name].splice(Number(b.dataset.i), 1); save(); rerender(); } });
      tb.querySelector('.rx-add').onclick = () => { state[name].push(TABLES[name].add(state[name])); save(); rerender(); };
    });
    $$('[data-cab]').forEach(el => el.oninput = () => { state.cabinets[Number(el.dataset.cab)][el.dataset.k] = el.value; save(); });
    $$('.check[data-sec]').forEach(c => {
      const o = state.checks[c.dataset.sec][Number(c.dataset.i)];
      c.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { o.st = o.st === b.dataset.st ? '' : b.dataset.st; save(); rerender(); });
      c.querySelector('[data-note]').oninput = e => { o.note = e.target.value; save(); };
    });
    $$('.rx-allc').forEach(b => b.onclick = () => { state.checks[b.dataset.sec].forEach(o => { if (!o.st) o.st = 'C'; }); save(); rerender(); });
    $$('.rx-photos').forEach(box => {
      const arr = getPath(box.dataset.ph);
      EDP.bindPicker(box, async added => { arr.push(...added.map(p => ({ data: p.data, caption: '' }))); save(); rerender(); });
      box.querySelectorAll('.photo').forEach(ph => {
        const i = Number(ph.dataset.i);
        ph.querySelector('.x').onclick = () => { arr.splice(i, 1); save(); rerender(); };
        ph.querySelector('.ed').onclick = () => EDP.editPhoto(arr[i].data, d => { arr[i].data = d; save(); rerender(); });
        ph.querySelector('input').oninput = e => { arr[i].caption = e.target.value; save(); };
      });
    });
    const pe = $('#planEdit');
    if (pe) {
      const edit = async () => {
        /* keep the separate marks so they can still be moved or changed later */
        const base = state.planBase || PLAN, editable = !state.plan || Array.isArray(state.planOps); let ops = null;
        const d = await EDPTools.annotate(editable ? base : state.plan, { max: 2000, tool: 'num', ops: editable ? state.planOps : null, keepOps: o => { ops = o; } });
        if (d) { state.plan = d; state.planOps = editable ? ops : null; save(); rerender(); }
      };
      pe.onclick = edit; const pb = $('#planBox'); if (pb) pb.onclick = edit;
      const pr = $('#planReset'); if (pr) pr.onclick = () => { if (confirm(t('drawClearConfirm'))) { state.plan = null; state.planOps = null; save(); rerender(); } };
    }
    /* project without a fixed plan: the user adds the layout drawing once (kept as the clean base) */
    const pf = $('#planFile'); if (pf) pf.onchange = async e => {
      const f = [...e.target.files]; e.target.value = ''; if (!f.length) return;
      const [ph] = await EDP.readPhotos(f.slice(0, 1)); if (!ph) return;
      state.planBase = ph.data; state.plan = null; state.planOps = null; save(); rerender();
    };
    const mb = $('#mapBtn'); if (mb) mb.onclick = async () => {
      const r = await EDPTools.mapCapture({ query: [val('street'), val('city'), val('country')].filter(Boolean).join(', '), lat: state.geo && state.geo.lat, lon: state.geo && state.geo.lon });
      if (r) { state.overview.push({ data: r.data, caption: '' }); state.geo = { lat: r.lat, lon: r.lon }; save(); rerender(); }
    };
    $$('[data-ins]').forEach(el => el.oninput = () => { const b = state.insulation[Number(el.dataset.ins)]; if (el.dataset.r) b.r[el.dataset.r] = el.value; else b[el.dataset.k] = el.value; save(); });
    $$('.rx-del-ins').forEach(b => b.onclick = () => { if (confirm(tx('confirmDel'))) { state.insulation.splice(Number(b.dataset.i), 1); save(); rerender(); } });
    const ai = $('#addIns'); if (ai) ai.onclick = () => { state.insulation.push({ name: '', v: '1000', d: '60', r: {} }); save(); rerender(); };
    $$('[data-dc]').forEach(el => {
      if (el.tagName !== 'INPUT') return;
      el.oninput = () => { const inv = state.dc[Number(el.dataset.dc)]; if (el.dataset.s === undefined) inv.inv = el.value; else inv.strings[Number(el.dataset.s)][el.dataset.k] = el.value; save(); };
    });
    $$('.rx-add-str').forEach(b => b.onclick = () => {
      const i = Number(b.dataset.dc), inv = state.dc[i], n = inv.strings.length + 1;
      inv.strings.push({ id: `${i + 1}.${n}`, mppt: String(Math.ceil(n / 2)) }); save(); rerender();
    });
    $$('.rx-del-str').forEach(b => b.onclick = () => { state.dc[Number(b.dataset.dc)].strings.splice(Number(b.dataset.s), 1); save(); rerender(); });
    $$('.rx-del-inv').forEach(b => b.onclick = () => { if (confirm(tx('confirmDel'))) { state.dc.splice(Number(b.dataset.i), 1); save(); rerender(); } });
    const av = $('#addInv'); if (av) av.onclick = () => { const n = state.dc.length + 1; state.dc.push({ inv: `${tx('invId')} ${n}`, strings: [{ id: `${n}.1`, mppt: '1' }, { id: `${n}.2`, mppt: '1' }] }); save(); rerender(); };
  }

  /* ---------- PDF ---------- */
  const allImages = () => [...(state.meas ? state.meas.points.flatMap(p => p.entries.flatMap(e => e.photos)) : []), ...(state.plan ? [{ data: state.plan }] : []), ...(state.planBase ? [{ data: state.planBase }] : []), ...state.overview, ...Object.values(state.checks).flat().flatMap(c => c.photos), ...Object.values(state.photoDoc).flat()].map(p => p.data);
  function pdfBlob() {
    const title = tx(P.measureOnly ? 'titleMeas' : 'title'), doc = new TinyPDF({ title: 'Commissioning Report' });
    const C = { navy: '#272e3b', teal: '#14a9bb', ink: '#17212b', muted: '#5f6c78', line: '#d9e1e7', red: '#b42318', green: '#1f7a3d', head: '#173f4a' }, M = 15, W = 180;
    let y = 0;
    const page = () => { EDP.pdfHeader(doc, title + ' – ' + (val('project') || ''), logo); y = 34; };
    const ensure = h => { if (y + h > 278) { doc.addPage(); page(); } };
    const heading = s => { ensure(40); y += 2; doc.rect(M, y - 5, W, 8, '#eef2f5'); doc.text(s.toUpperCase(), M + 3, y + .5, 10.5, 'bold', C.navy); y += 9; };
    const sub = s => { ensure(32); doc.text(s, M, y, 9.5, 'bold', C.teal); y += 6; };
    const row = (k, v) => {
      const lines = doc.wrap(v || '—', 100, 9); ensure(Math.min(lines.length * 4 + 4, 60));
      const kl = doc.wrap(k, 72, 8); kl.forEach((ln, i) => doc.text(ln, M, y + i * 3.6, 8, 'bold', C.muted));
      lines.forEach((ln, i) => { ensure(5); doc.text(ln, M + 78, y + i * 4, 9, 'normal', C.ink); });
      y += Math.max(kl.length * 3.6, lines.length * 4) + 2.5; doc.line(M, y - 1.4, M + W, y - 1.4, C.line, .1);
    };
    const img = (data, maxH, cap) => { const j = EDP.jpegSync(data); if (!j) return; ensure(maxH + 8); try { y += doc.addJpegFit(j, M, y, W, maxH) + 2; } catch (e) {} if (cap) { doc.text(cap, M, y + 2, 8, 'normal', C.muted); y += 5; } y += 3; };
    /* table with wrapped cells and repeated header */
    const table = (cols, rows) => {
      const total = cols.reduce((a, c) => a + c.w, 0), k = W / total; cols.forEach(c => c.mm = c.w * k);
      const head = () => {
        const hl = cols.map(c => doc.wrap(c.h, c.mm - 2, 7)), hh = Math.max(...hl.map(l => l.length)) * 3.2 + 3;
        ensure(hh + 8); doc.rect(M, y, W, hh, C.head); let x = M;
        cols.forEach((c, i) => { hl[i].forEach((ln, j) => doc.text(ln, x + 1.2, y + 3.8 + j * 3.2, 7, 'bold', '#ffffff')); x += c.mm; }); y += hh;
      };
      head();
      rows.forEach(r => {
        const cl = cols.map((c, i) => doc.wrap(String(r[i] ?? ''), c.mm - 2, 7.5)), h = Math.max(1, ...cl.map(l => l.length)) * 3.4 + 2.6;
        if (y + h > 278) { doc.addPage(); page(); head(); }
        doc.rect(M, y, W, h, null, C.line, .2); let x = M;
        cols.forEach((c, i) => { cl[i].forEach((ln, j) => doc.text(ln, x + 1.2, y + 3.9 + j * 3.4, 7.5, i === 0 ? 'bold' : 'normal', C.ink)); x += c.mm; if (i < cols.length - 1) doc.line(x, y, x, y + h, C.line, .2); });
        y += h;
      });
      y += 5;
    };
    const fieldValue = it => {
      if (it.type === 'choice') { const v = val(it.k); return v ? tx(L['o_' + v] ? 'o_' + v : v) : ''; }
      if (it.type === 'date' && val(it.k)) return new Date(val(it.k)).toLocaleDateString(I18N.lang);
      return it.k === 'notes' ? state.notes : val(it.k);
    };
    page();
    /* cover */
    doc.text(val('project') || '—', M, y + 4, 20, 'bold', C.navy); y += 12;
    doc.text(title, M, y, 12, 'bold', C.teal); y += 6;
    if (val('date')) { doc.text(new Date(val('date')).toLocaleDateString(I18N.lang), M, y, 10, 'normal', C.muted); y += 6; }
    y += 2; const pl = state.plan || state.planBase || planData; if (pl) img(pl, 140, tx(P.planLabel || (PLAN ? 'plan' : 'planGeneric'))); state.overview.forEach(p => img(p.data, 150, p.caption));
    SECTIONS.forEach(sec => sec.items.forEach(it => {
      const s = Object.assign({}, state.v);
      if (it.show && !it.show(s)) return;
      if (it.overview) return;
      if (it.head) { if (it.head === 's11' || it.head === 's11m') heading(tx(P.measureOnly ? 's1m' : 's1')); if (it.head === 's21') heading(tx('s2')); sub(tx(it.head)); return; }
      if (it.table) {
        const T = TABLES[it.table], rows = state[it.table]; if (!rows.length) return;
        if (it.table === 'breakers') sub(tx('s25'));
        if (it.table === 'inverters') heading(tx('s5'));
        if (it.table !== 'breakers' && it.table !== 'areas') sub(tx(T.head)); if (it.table === 'areas') sub(tx('s23'));
        table(T.cols.map(([, lk], i) => ({ h: tx(lk), w: i === 0 ? 1.4 : 1 })), rows.map(r => T.cols.map(([k]) => r[k] || '')));
        return;
      }
      if (it.cabinets) {
        sub(tx('s251'));
        table([{ h: tx('type'), w: 1.5 }, { h: tx('cabId'), w: 1.2 }, { h: tx('protType'), w: 1.1 }, { h: tx('brand'), w: 1 }, { h: tx('model'), w: 1 }, { h: tx('maxI'), w: .8 }, { h: tx('comments'), w: 1.6 }],
          state.cabinets.map(c => [nameOf(c), c.cab || '', c.prot || '', c.brand || '', c.model || '', c.maxI || '', c.comment || '']));
        return;
      }
      if (it.checks) {
        heading(tx('s3'));
        CHECKS.forEach(([secK]) => {
          sub(tx(secK));
          table([{ h: '#', w: .3 }, { h: 'Points to check', w: 2.6 }, { h: 'Conform / Not conform / NA', w: 1.4 }, { h: tx('remark'), w: 2.4 }],
            state.checks[secK].map((c, i) => [String(i + 1), nameOf(c), c.st ? tx('st_' + c.st) : tx('notChecked'), c.note || '']));
          state.checks[secK].forEach(c => c.photos.forEach(p => img(p.data, 70, `${tx(secK)} – ${nameOf(c)}${p.caption ? ' – ' + p.caption : ''}`)));
        });
        return;
      }
      if (it.photoDoc) {
        sub(tx('s310'));
        state.photoSubjects.forEach(o => { const a = state.photoDoc[o.id] || []; if (!a.length) return; ensure(20); doc.text(nameOf(o), M, y, 9, 'bold', C.ink); y += 5; a.forEach(p => img(p.data, 85, p.caption)); });
        return;
      }
      if (it.insulation) {
        heading(tx('s4')); sub(tx('s411'));
        state.insulation.forEach((b, i) => {
          ensure(30); doc.text(`${tx('installation')}: ${b.name || i + 1}`, M, y, 8.5, 'bold', C.ink); y += 4;
          table([{ h: tx('conductors'), w: 1.8 }, ...CONDUCTORS.map(cn => ({ h: cn, w: 1 }))],
            [[tx('testV'), ...CONDUCTORS.map(() => b.v || '')], [tx('dur'), ...CONDUCTORS.map(() => b.d || '')], [tx('res'), ...CONDUCTORS.map(cn => b.r[cn] || '')]]);
        });
        return;
      }
      if (it.dc) {
        sub(tx('s42'));
        state.dc.forEach(inv => {
          ensure(30); doc.text(inv.inv || '', M, y, 8.5, 'bold', C.ink); y += 4;
          table([{ h: tx('string'), w: .9 }, { h: 'MPPT', w: .7 }, { h: tx('modPerString'), w: 1 }, { h: 'Voc [V]', w: 1 }, { h: 'Isc [A]', w: 1 }, { h: tx('orient'), w: 1 }, { h: tx('incl'), w: 1 }, { h: tx('riso'), w: 1.2 }],
            inv.strings.map(s => [s.id, s.mppt, s.n, s.voc, s.isc, s.orient, s.incl, s.riso].map(v => v || '')));
        });
        return;
      }
      row(label(it), fieldValue(it));
    }));
    /* measurements (ISO 2859-1) */
    if (P.measure && state.meas.points.length) {
      heading(tx(P.measureOnly ? 'measPdfTitle2' : 'measPdfTitle'));
      doc.text(tx('measPdfLevel', { l: state.meas.level }), M, y, 8.5, 'normal', C.muted); y += 6;
      table([{ h: tx('measPoint'), w: 2.4 }, { h: tx('measNominal'), w: .9 }, { h: tx('measTol'), w: .6 }, { h: tx('measLot'), w: .8 }, { h: tx('measSampleH'), w: .7 }, { h: tx('measCount'), w: .7 }, { h: 'Min', w: .6 }, { h: 'Max', w: .6 }, { h: tx('measMean'), w: .7 }, { h: tx('measOut'), w: .7 }, { h: tx('measResult'), w: 1 }],
        state.meas.points.map(p => { const s = measStats(p); return [pName(p), `${p.nominal} ${p.unit}`, `± ${p.tol}`, String(lotOf(p)), String(s.need), String(s.n), s.n ? fmt(s.min) : '', s.n ? fmt(s.max) : '', s.n ? fmt(s.mean) : '', String(s.bad), s.bad ? tx('measResBad') : s.done ? tx('measResOk') : tx('measResOpen')]; }));
      state.meas.points.forEach((p, i) => {
        if (!p.entries.length) return;
        sub(`${i + 1}. ${pName(p)} – ${p.nominal} ${p.unit} ± ${p.tol}`);
        table([{ h: '#', w: .4 }, { h: tx('measValueH', { u: p.unit }), w: 1 }, { h: tx('measDev'), w: .9 }, { h: tx('measResult'), w: .9 }, { h: tx('measWhere'), w: 3 }],
          p.entries.map((e, j) => { const ok = okOf(p, e), d = num(e.v) === null ? '' : fmt(num(e.v) - num(p.nominal)); return [String(j + 1), e.v, d, ok === null ? '' : ok ? 'OK' : 'NOK', e.where || '']; }));
        /* photo grid, 3 per row */
        const pdfPh = state.meas.pdfPhotos || 'all'; const ph = pdfPh === 'none' ? [] : p.entries.filter(e => pdfPh === 'all' || okOf(p, e) === false).flatMap(e => { const j = p.entries.indexOf(e); return e.photos.map(x => ({ d: x.data, c: `#${j + 1} · ${e.v} ${p.unit}${okOf(p, e) === false ? ' · NOK' : ''}`, bad: okOf(p, e) === false })); });
        const cw = 58, ch = 43, gap = 3;
        for (let k = 0; k < ph.length; k += 3) {
          ensure(ch + 9);
          ph.slice(k, k + 3).forEach((x, n) => { const j = thumbs.get(x.d) || EDP.jpegSync(x.d); const xx = M + n * (cw + gap); if (j) { try { doc.addJpegFit(j, xx, y, cw, ch); } catch (er) {} } doc.text(x.c, xx, y + ch + 3.5, 7, 'bold', x.bad ? C.red : C.muted); });
          y += ch + 8;
        }
        y += 2;
      });
    }
    EDP.pdfFooter(doc);
    return doc.output();
  }
  const pdfName = () => EDP.safeName(`${P.measureOnly ? 'Measurement_Report' : 'Commissioning_Report'}_${val('project') || P.project}_${(val('date') || today()).replace(/-/g, '')}.pdf`);
  const thumbs = new Map();
  function thumb(d) {
    if (thumbs.has(d)) return Promise.resolve(thumbs.get(d));
    return new Promise(res => { const im = new Image(); im.onload = () => { const k = Math.min(1, 720 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); const j = c.toDataURL('image/jpeg', 0.6); thumbs.set(d, j); res(j); }; im.onerror = () => res(null); im.src = d; });
  }
  async function makePdf() {
    if (!val('project').trim()) { toast(t('projectRequired'), 3500); active = 'project'; renderTabs(); renderPanel(); const f = $('#projectField'); if (f) { f.classList.add('invalid'); f.focus(); } return null; }
    await Promise.all(allImages().map(d => EDP.ensureJpeg(d)));
    /* measurement photos go in the PDF as small thumbnails (there can be hundreds) */
    if (P.measure && state.meas) await Promise.all(state.meas.points.flatMap(p => p.entries.flatMap(e => e.photos.map(x => thumb(x.data)))));
    try { return pdfBlob(); } catch (e) { console.error(e); toast(t('pdfFailed')); return null; }
  }
  $('#pdfBtn').onclick = async () => { const b = await makePdf(); if (b) EDP.download(b, pdfName()); };
  $('#shareBtn').onclick = async () => { const b = await makePdf(); if (b) EDP.deliver(b, pdfName(), 'Commissioning Report ' + val('project')).catch(e => { if (e && e.name !== 'AbortError') EDP.download(b, pdfName()); else toast(t('sharingCancelled')); }); };
  $('#resetBtn').onclick = () => { if (!confirm(tx('confirmNew'))) return; state = blank(); state.cmFree = true; save(); active = 'project'; renderTabs(); renderPanel(); };

  function renderAll() { renderTabs(); renderPanel(); }
  I18N.onChange(renderAll);
  EDP.initShell();
  EDP.imageData('assets/edp-logo.jpg').then(d => { logo = d; });
  let planData = null; if (PLAN) EDP.imageData(PLAN).then(d => { planData = d; });
  (async () => {
    const saved = await EDP.bigLoad(KEY);
    state = saved ? Object.assign(blank(), saved) : blank();
    if (P.measure && !(state.meas && state.meas.points)) state.meas = { level: 'II', points: measPoints() };
    /* older drafts: photo subjects become an editable list */
    if (!saved || !saved.photoSubjects) state.photoSubjects = PHOTO_DOC.map(k => ({ id: k, k }));
    state.photoSubjects.forEach(o => { state.photoDoc[o.id] ??= []; });
    /* project data from the layout plan: fill in what is still empty */
    Object.entries(P.defaults || {}).forEach(([k, v]) => { if (!(state.v[k] || '').trim()) state.v[k] = v; });
    Object.entries(P.replace || {}).forEach(([k, [from, to]]) => { if ((state.v[k] || '').trim() === from) state.v[k] = to; });
    renderAll();
    /* same report on computer and phone */
    if (window.EDPCloud) EDPCloud.watch(KEY, { get: () => state, apply: d => { state = Object.assign(blank(), d); EDP.bigSave(KEY, state); renderAll(); } });
    /* commissioning manager stays empty: everyone fills in their own name (6.1 filled it in automatically – undo that once) */
    EDPAuth.require().then(p => { me = p; if (!state.cmFree) { if (p && p.full_name && state.v.cm === p.full_name) state.v.cm = ''; state.cmFree = true; save(); if (active === 'project') keep(renderPanel); } });
  })();
})();
