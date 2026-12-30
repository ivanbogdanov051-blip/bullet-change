// ============================================================
//  NAMES — upgrades, weapons, outfits and emotes in the four languages, one per line:
//    English|Russian|Arabic|Spanish      (the English name is also the name used in the code)
//  A new upgrade or item needs its line here: tests/i18n.test.mjs lists what is missing.
// ============================================================
const LIST = `
Sharpened Lead|Заточенный свинец|رصاص مسنون|Plomo afilado
Hollow Points|Полые пули|رؤوس مجوفة|Puntas huecas
Depleted Uranium|Обеднённый уран|يورانيوم منضب|Uranio empobrecido
Neutron Core|Нейтронное ядро|نواة نيوترونية|Núcleo de neutrones
Bullet of Truth|Пуля правды|رصاصة الحقيقة|Bala de la verdad
Spicy Bullets|Острые пули|رصاص حار|Balas picantes
Angry Gun|Злая пушка|سلاح غاضب|Arma enfadada
Glass Cannon|Стеклянная пушка|مدفع زجاجي|Cañón de cristal
Paper Cannon|Бумажная пушка|مدفع ورقي|Cañón de papel
Overkill|Перебор|قوة مفرطة|Exageración
Heavy Metal|Хеви-метал|معدن ثقيل|Metal pesado
Cursed Coin|Проклятая монета|عملة ملعونة|Moneda maldita
Screamer Rounds|Визжащие пули|رصاص صارخ|Balas chillonas
Trigger Finger|Палец на курке|إصبع الزناد|Dedo de gatillo
Overclock|Разгон|كسر السرعة|Sobrecarga
Caffeinated Trigger|Курок на кофеине|زناد بالكافيين|Gatillo con cafeína
Hummingbird|Колибри|الطائر الطنان|Colibrí
Minigun Mode|Режим минигана|وضع الرشاش الدوار|Modo ametralladora
Spray and Pray|Пали наугад|رش وتمنَّ|Dispara y reza
Pea Shooter|Горохострел|قاذف البازلاء|Lanzaguisantes
Steady Hands|Твёрдая рука|يد ثابتة|Pulso firme
Laser Sight|Лазерный прицел|مؤشر ليزر|Mira láser
Precision Engineering|Точная механика|هندسة دقيقة|Ingeniería de precisión
Fast Bullets|Быстрые пули|رصاص سريع|Balas rápidas
Railgun Rounds|Рельсовые пули|رصاص كهرومغناطيسي|Balas de riel
Sniper Kit|Набор снайпера|عدة القناص|Kit de francotirador
Slow-Mo Bullets|Замедленные пули|رصاص بطيء|Balas a cámara lenta
Big Bullets|Большие пули|رصاص كبير|Balas grandes
Beach Ball Ammo|Пляжные мячи|كرات الشاطئ|Pelotas de playa
Planet Rounds|Пули-планеты|رصاص كوكبي|Balas planeta
Tiny Bullets|Крошечные пули|رصاص صغير|Balas diminutas
Long Barrel|Длинный ствол|ماسورة طويلة|Cañón largo
Short Fuse|Короткий фитиль|فتيل قصير|Mecha corta
Bullet Train|Пуля-поезд|قطار الرصاص|Tren bala
Ammo Belt|Патронная лента|حزام ذخيرة|Cinta de munición
Extended Mag|Увеличенный магазин|مخزن موسع|Cargador ampliado
Drum Mag|Барабанный магазин|مخزن أسطواني|Cargador de tambor
Bottomless Pit|Бездонная яма|حفرة بلا قاع|Pozo sin fondo
Bottomless Clip|Бездонный магазин|مخزن بلا قاع|Cargador sin fondo
Quick Reload|Быстрая перезарядка|تلقيم سريع|Recarga rápida
Speed Loader|Скорозарядник|ملقم سريع|Cargador veloz
Spring-Loaded Mag|Подпружиненный магазин|مخزن بنابض|Cargador con muelle
Reload Ring|Кольцо перезарядки|حلقة التلقيم|Anillo de recarga
Reload Storm|Буря перезарядки|عاصفة التلقيم|Tormenta de recarga
Grand Finale|Грандиозный финал|الختام الكبير|Gran final
Opening Act|На разогреве|عرض الافتتاح|Acto de apertura
Double Tap|Двойной выстрел|طلقتان متتاليتان|Doble disparo
Triple Threat|Тройная угроза|تهديد ثلاثي|Triple amenaza
Shotgun Conversion|Переделка в дробовик|تحويل لبندقية خرطوش|Conversión a escopeta
Party Popper|Хлопушка|مفرقعة الحفلة|Lanzaconfeti
Bullet Hose|Пулевой шланг|خرطوم رصاص|Manguera de balas
Fan Club|Фан-клуб|نادي المعجبين|Club de fans
Peacock|Павлин|الطاووس|Pavo real
Rear Guard|Тыловая охрана|حرس الخلف|Retaguardia
Paranoid|Параноик|المرتاب|Paranoico
Lucky Shot|Удачный выстрел|طلقة محظوظة|Tiro afortunado
Four-Leaf|Четыре листика|أربع ورقات|Cuatro hojas
Jackpot|Большая удача|الحظ الأكبر|Gran premio
Hailstorm|Град|عاصفة برد|Granizada
Bee Hive|Улей|خلية نحل|Colmena
The Swarm|Рой|السرب|El enjambre
Firecrackers|Петарды|مفرقعات|Petardos
Explosive Rounds|Разрывные пули|رصاص متفجر|Balas explosivas
HE Shells|Фугасные снаряды|قذائف شديدة الانفجار|Proyectiles explosivos
Nuke Lite|Мини-бомба|قنبلة مخففة|Bomba ligera
Blockbuster Mode|Режим блокбастера|وضع الفيلم الضخم|Modo superproducción
Rocket Jumper|Ракетный прыгун|قافز الصواريخ|Saltador de cohetes
Sticky Bombs|Липкие бомбы|قنابل لاصقة|Bombas pegajosas
Sticky Situation|Липкое дело|موقف لاصق|Situación pegajosa
Timebomb|Бомба с таймером|قنبلة موقوتة|Bomba de tiempo
Cluster Rounds|Кассетные пули|رصاص عنقودي|Balas de racimo
Popcorn|Попкорн|فشار|Palomitas
Fireworks Show|Салют|عرض ألعاب نارية|Fuegos artificiales
Splitter|Расщепитель|المُجزِّئ|Divisor
Hydra Rounds|Пули гидры|رصاص الهيدرا|Balas hidra
Mitosis|Митоз|انقسام خلوي|Mitosis
Grenade Gun|Гранатная пушка|قاذف قنابل|Lanzagranadas
Mortar|Миномёт|مدفع هاون|Mortero
Hot Potato|Горячая картошка|بطاطا ساخنة|Patata caliente
Loud Exit|Громкий уход|رحيل صاخب|Salida ruidosa
Farewell Boom|Прощальный бабах|انفجار الوداع|Adiós explosivo
Spite|Назло|نكاية|Despecho
Rubber Bullets|Резиновые пули|رصاص مطاطي|Balas de goma
Bunny Bounce|Заячий отскок|قفزة الأرنب|Rebote de conejo
Super Bouncy|Суперпрыгучий|ارتداد خارق|Superrebote
Pinball Wizard|Мастер пинбола|ساحر البينبول|Mago del pinball
Flubber|Флаббер|مطاط عجيب|Superchicle
Doom Ricochet|Роковой рикошет|ارتداد الهلاك|Rebote fatal
Dodgeball|Вышибалы|كرة المراوغة|Balón prisionero
Drill Bits|Свёрла|رؤوس مثقاب|Brocas
Armor Piercing|Бронебойные|خارق الدروع|Perforante
Ghost Bullets|Пули-призраки|رصاص شبحي|Balas fantasma
Phantom Rounds|Фантомные пули|طلقات الطيف|Balas espectro
Cosmic Ray|Космический луч|شعاع كوني|Rayo cósmico
Magnetic Ammo|Магнитные патроны|ذخيرة مغناطيسية|Munición magnética
Heat Seekers|Тепловые искатели|متعقبات الحرارة|Buscacalor
Smart Bullets|Умные пули|رصاص ذكي|Balas listas
Guided Missiles|Управляемые ракеты|صواريخ موجهة|Misiles guiados
Magic Missile|Волшебная ракета|صاروخ سحري|Misil mágico
Boomerang|Бумеранг|بوميرانغ|Bumerán
Return to Sender|Вернуть отправителю|إعادة إلى المرسل|Devuelto al remitente
Zigzag|Зигзаг|تعرج|Zigzag
Dizzy Bullets|Шальные пули|رصاص مترنح|Balas mareadas
Snake Shot|Змеиный выстрел|طلقة الأفعى|Tiro serpiente
Accelerator|Ускоритель|المسرّع|Acelerador
Light Speed|Скорость света|سرعة الضوء|Velocidad de la luz
Snowball|Снежок|كرة ثلج|Bola de nieve
Avalanche|Лавина|انهيار ثلجي|Avalancha
Feather Bullets|Пули-пёрышки|رصاص ريشي|Balas pluma
Anti-Grav Rounds|Антигравитация|رصاص مضاد للجاذبية|Balas antigravedad
Hot Sauce|Острый соус|صلصة حارة|Salsa picante
Flamethrower Ammo|Огнемётные патроны|ذخيرة قاذف اللهب|Munición lanzallamas
Dragon Breath|Дыхание дракона|أنفاس التنين|Aliento de dragón
Sun in a Shell|Солнце в патроне|شمس في خرطوشة|Sol en un cartucho
Pocket Sun|Карманное солнце|شمس الجيب|Sol de bolsillo
Ice Cubes|Кубики льда|مكعبات ثلج|Cubitos de hielo
Frostbite|Обморожение|لسعة الصقيع|Congelación
Cold Blooded|Хладнокровный|بدم بارد|Sangre fría
Absolute Zero|Абсолютный ноль|الصفر المطلق|Cero absoluto
Snowman|Снеговик|رجل الثلج|Muñeco de nieve
Static Shock|Удар статикой|صدمة ساكنة|Descarga estática
Stun Gun|Электрошокер|مسدس صاعق|Pistola eléctrica
Tesla Coil|Катушка Теслы|ملف تسلا|Bobina Tesla
Electric Boogaloo|Электрический буги|رقصة الكهرباء|Boogaloo eléctrico
Thunder God|Повелитель грома|سيد الرعد|Señor del trueno
Tiny Tornado|Крошечный торнадо|إعصار صغير|Tornadito
Mini Singularity|Мини-сингулярность|تفرد مصغر|Minisingularidad
Event Horizon|Горизонт событий|أفق الحدث|Horizonte de sucesos
Lucky Socks|Счастливые носки|جوارب الحظ|Calcetines de la suerte
Weak Spot Finder|Искатель слабых мест|كاشف نقاط الضعف|Buscapuntos débiles
Assassin Training|Уроки ниндзя|تدريب التسلل|Entrenamiento sigiloso
Crit Machine|Крит-машина|آلة الضربات الحرجة|Máquina de críticos
Headhunter|Охотник за головами|صياد الرؤوس|Cazacabezas
Big Brain Aim|Умный прицел|تصويب العباقرة|Puntería de genio
Vampire Fangs|Клыки вампира|أنياب مصاص الدماء|Colmillos de vampiro
Blood Bank|Банк крови|بنك الدم|Banco de sangre
Count Bitealot|Граф Кусака|الكونت عضاض|Conde Mordiscos
Leech Field|Поле пиявок|حقل العلق|Campo de sanguijuelas
Snack Break|Перекус|استراحة وجبة|Pausa para picar
All-You-Can-Eat|Шведский стол|بوفيه مفتوح|Bufé libre
Band-Aid|Пластырь|لصقة جروح|Tirita
Troll Blood|Кровь тролля|دم الترول|Sangre de trol
Phoenix Down Jacket|Пуховик феникса|سترة العنقاء|Plumífero de fénix
Extra Snack|Ещё вкусняшка|وجبة إضافية|Bocado extra
Thick Skin|Толстая кожа|جلد سميك|Piel gruesa
Chonky|Пухляш|ممتلئ|Regordete
Absolute Unit|Настоящая глыба|ضخم للغاية|Mole absoluta
Juggernaut|Джаггернаут|العملاق الكاسح|Gigante imparable
Kevlar Vest|Кевларовый жилет|سترة كيفلار|Chaleco de kevlar
Riot Shield|Щит спецназа|درع مكافحة الشغب|Escudo antidisturbios
Fortress|Крепость|الحصن|Fortaleza
Cactus Suit|Костюм кактуса|بدلة الصبار|Traje de cactus
Porcupine|Дикобраз|النيص|Puercoespín
Shrink Ray|Луч уменьшения|شعاع التصغير|Rayo reductor
Ant Mode|Режим муравья|وضع النملة|Modo hormiga
Featherweight|Легковес|وزن الريشة|Peso pluma
Running Shoes|Беговые кроссовки|حذاء الجري|Zapatillas de correr
Rocket Boots|Ракетные ботинки|حذاء صاروخي|Botas cohete
Supersonic Socks|Сверхзвуковые носки|جوارب أسرع من الصوت|Calcetines supersónicos
Speed Demon|Демон скорости|شيطان السرعة|Demonio veloz
Marathon Lungs|Лёгкие марафонца|رئتا العدّاء|Pulmones de maratón
Second Wind|Второе дыхание|نَفَس ثانٍ|Segundo aliento
Iron Lungs|Железные лёгкие|رئتان من حديد|Pulmones de hierro
Endless Lungs|Бесконечное дыхание|نفس لا ينتهي|Pulmones infinitos
Energy Drink|Энергетик|مشروب طاقة|Bebida energética
Adrenaline|Адреналин|أدرينالين|Adrenalina
Nitro|Нитро|نيترو|Nitro
Turbo Legs|Турбоноги|ساقا التيربو|Piernas turbo
Springs|Пружины|نوابض|Muelles
Pogo Stick|Палка-прыгалка|عصا القفز|Saltador
Bunny Hop|Заячий прыжок|نطّة الأرنب|Salto de conejo
Extra Jump|Ещё прыжок|قفزة إضافية|Salto extra
Triple Jump|Тройной прыжок|قفزة ثلاثية|Triple salto
Cloud Walker|Идущий по облакам|الماشي على الغيوم|Caminante de nubes
Parkour Master|Мастер паркура|خبير الباركور|Maestro del parkour
Moon Shoes|Лунные туфли|حذاء القمر|Zapatos lunares
Astronaut|Космонавт|رائد فضاء|Astronauta
Anvil Boots|Ботинки-наковальни|حذاء السندان|Botas yunque
Dash|Рывок|اندفاعة|Embestida
Blink Dash|Мгновенный рывок|اندفاعة خاطفة|Embestida relámpago
Ninja|Ниндзя|نينجا|Ninja
Glider|Планер|طائرة شراعية|Planeador
Parachute Pants|Штаны-парашют|سروال المظلة|Pantalones paracaídas
Flying Circus|Летающий цирк|سيرك طائر|Circo volador
Ground Pound|Удар о землю|ضربة أرضية|Golpe al suelo
Meteor Strike|Удар метеора|ضربة نيزك|Impacto de meteoro
Hammer of Thunder|Молот грома|مطرقة الرعد|Martillo del trueno
Recoil Surfing|Сёрфинг на отдаче|ركوب الارتداد|Surf de retroceso
Gun Grenade|Пушка-граната|السلاح القنبلة|Arma granada
Yeet Cannon|Швырятель|مدفع القذف|Cañón lanzador
Bullet Pinata|Пулевая пиньята|بينياتا الرصاص|Piñata de balas
Quick Hands|Ловкие руки|يدان سريعتان|Manos rápidas
Yeetageddon|Швырмагеддон|معركة القذف الكبرى|Lanzagedón
Buddy Orb|Шар-приятель|كرة صديقة|Orbe amigo
Orb Squad|Отряд шаров|فرقة الكرات|Escuadrón de orbes
Planetary System|Планетная система|نظام كوكبي|Sistema planetario
Nova|Нова|نوفا|Nova
Supernova|Сверхновая|مستعر أعظم|Supernova
Knockback Rounds|Отбрасывающие пули|رصاص دافع|Balas de empuje
Leaf Blower|Воздуходувка|نافخ الأوراق|Soplador de hojas
Wrecking Ball|Шар-разрушитель|كرة الهدم|Bola de demolición
Yeet Rounds|Швырпули|رصاص القذف بعيدًا|Balas lanzadoras
Lasso Bullets|Пули-лассо|رصاص الحبل|Balas lazo
Air Ace|Ас воздуха|بطل الجو|As del aire
Sky Pirate|Небесный пират|قرصان السماء|Pirata del cielo
Berserker|Берсерк|المقاتل الهائج|Berserker
Last Stand|Последний рубеж|الصمود الأخير|Última defensa
Drive-By|Стрельба на бегу|إطلاق أثناء الجري|Disparo en marcha
Camper|Кемпер|المتربص|Campero
Turret Mode|Режим турели|وضع البرج|Modo torreta
Rainbow Rounds|Радужные пули|رصاص قوس قزح|Balas arcoíris
Confetti Cannon|Конфетти-пушка|مدفع القصاصات|Cañón de confeti
Disco Ball|Диско-шар|كرة الديسكو|Bola de discoteca
Black Hole Sun|Солнце чёрной дыры|شمس الثقب الأسود|Sol de agujero negro
God Gun|Легендарная пушка|السلاح الأسطوري|Arma suprema
Chaos Engine|Двигатель хаоса|محرك الفوضى|Motor del caos
Bullet Hell|Пулевой ад|جحيم الرصاص|Infierno de balas
Duct Tape Scope|Прицел на скотче|منظار بشريط لاصق|Mira con cinta
Greased Barrel|Смазанный ствол|ماسورة مزيتة|Cañón engrasado
Pocket Lint|Карманный пух|وبر الجيب|Pelusa de bolsillo
Protein Shake|Протеиновый коктейль|مخفوق البروتين|Batido de proteínas
Comfy Sneakers|Удобные кеды|حذاء رياضي مريح|Zapatillas cómodas
Hot Coffee|Горячий кофе|قهوة ساخنة|Café caliente
Shiny Casing|Блестящая гильза|غلاف لامع|Casquillo brillante
Bubble Wrap|Пупырка|فقاعات التغليف|Plástico de burbujas
Mild Salsa|Лёгкая сальса|صلصة خفيفة|Salsa suave
Cold Brew|Холодный кофе|قهوة باردة|Café frío
Trick Shot|Трюковой выстрел|طلقة استعراضية|Tiro con truco
Pinwheel|Вертушка|مروحة ورقية|Molinillo
Kinetic Battery|Кинетическая батарея|بطارية حركية|Batería cinética
Thermite|Термит|ثيرمايت|Termita
Glacier Gun|Ледниковая пушка|سلاح الجليد|Arma glaciar
Storm Chaser|Охотник за бурей|مطارد العواصف|Cazatormentas
Vampire Bats|Летучие вампиры|خفافيش مصاصة دماء|Murciélagos vampiro
Shockwave Boots|Ботинки ударной волны|حذاء الموجة الصادمة|Botas de choque
Atomic Pinata|Атомная пиньята|بينياتا ذرية|Piñata atómica
Dragon Lord|Повелитель драконов|سيد التنانين|Señor dragón
Time Warp|Искажение времени|تشويه الزمن|Distorsión temporal
Infinity Orb|Шар бесконечности|كرة اللانهاية|Orbe infinito
Espresso Shot|Эспрессо|جرعة إسبريسو|Café expreso
Pocket Sand|Карманный песок|رمل الجيب|Arena de bolsillo
Rubber Duck Ammo|Резиновые уточки|ذخيرة البط المطاطي|Munición patito
Spicy Sauce|Пряный соус|صلصة لاذعة|Salsa especiada
Barrel Extension|Удлинитель ствола|امتداد الماسورة|Extensión de cañón
Snack Pouch Mag|Магазин для снеков|مخزن الوجبات|Cargador de meriendas
Butter Fingers (Good Kind)|Пальцы в масле (в хорошем смысле)|أصابع زبدية (بالمعنى الجيد)|Dedos de mantequilla (de los buenos)
Comfy Shoes|Удобные туфли|حذاء مريح|Zapatos cómodos
Trampoline Socks|Носки-батуты|جوارب الترامبولين|Calcetines trampolín
Vitamin Gummies|Витаминные мармеладки|حلوى فيتامينات|Gominolas vitaminadas
Lucky Penny|Счастливая монетка|قرش الحظ|Centavo de la suerte
Sharp Eyes|Зоркий глаз|عينان حادتان|Vista aguda
Cardio Day|День кардио|يوم الكارديو|Día de cardio
Shoulder Pads|Наплечники|واقيات الكتف|Hombreras
Baby Orb|Шарик-малыш|كرة صغيرة|Orbe bebé
Fizzy Rounds|Шипучие пули|رصاص فوار|Balas con gas
Wobble Gun|Качающаяся пушка|سلاح متمايل|Arma temblona
Heavy Slugs|Тяжёлые пули|رصاص ثقيل|Balas pesadas
Feather Boots|Ботинки-пёрышки|حذاء الريش|Botas de plumas
Pep Talk|Ободряющая речь|كلمة تشجيع|Charla motivadora
Spare Battery|Запасная батарейка|بطارية احتياطية|Pila de repuesto
Twin Pop|Двойной хлопок|فرقعة مزدوجة|Doble pum
Hot Wings|Горячие крылышки|أجنحة حارة|Alitas picantes
Freezer Burn|Ледяной ожог|حرق المجمّد|Quemadura de hielo
Pinball Machine|Пинбол-автомат|آلة البينبول|Máquina de pinball
Mosquito Swarm|Рой комаров|سرب بعوض|Nube de mosquitos
Laser Pointer|Лазерная указка|مؤشر ليزري|Puntero láser
Bulk Order|Оптовый заказ|طلب بالجملة|Pedido al por mayor
Pogo Pro|Профи прыжков|محترف القفز|Saltador pro
Hamster Wheel|Колесо хомяка|عجلة الهامستر|Rueda de hámster
Squeaky Hammer|Пищащий молоток|مطرقة صارّة|Martillo chillón
Disco Inferno|Диско-пожар|ديسكو ناري|Disco en llamas
Ninja Stars|Звёзды ниндзя|نجوم النينجا|Estrellas ninja
Hot Air Balloon|Воздушный шар|منطاد|Globo aerostático
Blood Orange|Красный апельсин|برتقال أحمر|Naranja sanguina
Sneaky Snake|Хитрая змея|أفعى ماكرة|Serpiente astuta
Pressure Cooker|Скороварка|قدر الضغط|Olla a presión
Coffee Grinder|Кофемолка|مطحنة قهوة|Molinillo de café
Rubber Band Gun|Резинкострел|مسدس الرباط المطاطي|Pistola de gomas
Parkour Gloves|Перчатки для паркура|قفازات الباركور|Guantes de parkour
Bubble Shield|Щит-пузырь|درع الفقاعة|Escudo burbuja
Lunar Sneakers|Лунные кроссовки|حذاء رياضي قمري|Zapatillas lunares
Sticky Fingers|Липкие пальцы|أصابع لاصقة|Dedos pegajosos
Revenge Plot|План мести|خطة انتقام|Plan de venganza
Rooftop Runner|Бегун по крышам|عدّاء الأسطح|Corredor de azoteas
Patient Sniper|Терпеливый снайпер|قناص صبور|Francotirador paciente
Fortune Cookie|Печенье с предсказанием|كعكة الحظ|Galleta de la fortuna
Kite Runner|Бегущий со змеем|راكض الطائرة الورقية|Corredor de cometas
Mini Gun Mode|Режим мини-пушки|وضع السلاح المصغر|Modo miniarma
Encore|На бис|إعادة العرض|Otra, otra
Ice Cube Tray|Форма для льда|قالب الثلج|Bandeja de hielo
Lightning Rod|Громоотвод|مانعة الصواعق|Pararrayos
Self Care|Забота о себе|العناية بالنفس|Cuidado personal
Bowling Ball|Шар для боулинга|كرة بولينغ|Bola de bolos
Spaghetti Code|Спагетти-код|شيفرة السباغيتي|Código espagueti
Pinata Party|Праздник с пиньятой|حفلة البينياتا|Fiesta de piñatas
Bat Out of Hell|Быстрее ветра|أسرع من الريح|Alma que lleva el viento
Snow Globe|Снежный шар|كرة الثلج الزجاجية|Bola de cristal nevada
Heat Seeker|Искатель тепла|باحث الحرارة|Buscador térmico
Zap Coil|Искровая катушка|ملف الصعق|Bobina chispeante
Railgun|Рельсотрон|المدفع السككي|Cañón de riel
Kangaroo Legs|Ноги кенгуру|ساقا الكنغر|Piernas de canguro
Jet Sneakers|Реактивные кеды|حذاء نفاث|Zapatillas a reacción
Trash Can Lid|Крышка от бака|غطاء سلة المهملات|Tapa de basura
Hydra Blood|Кровь гидры|دم الهيدرا|Sangre de hidra
Pocket Galaxy|Карманная галактика|مجرة الجيب|Galaxia de bolsillo
Shotgun Wedding|Свадьба с залпом|زفاف بالخرطوش|Boda con escopeta
Bouncy Castle|Надувной замок|قلعة نطاطة|Castillo hinchable
Cluster Truck|Грузовик с бомбочками|شاحنة العناقيد|Camión de racimos
Wall Hacks|Сквозь стены|عبر الجدران|A través de muros
Gravity Well|Гравитационный колодец|بئر الجاذبية|Pozo gravitatorio
Phoenix Feather|Перо феникса|ريشة العنقاء|Pluma de fénix
Reload Fireworks|Салют при перезарядке|ألعاب نارية عند التلقيم|Fuegos de recarga
Cannonball Dive|Прыжок бомбочкой|غطسة القذيفة|Salto bomba
Assassin Creed|Путь ниндзя|عهد المتسلل|Credo sigiloso
Iron Lunchbox|Железный ланчбокс|علبة غداء حديدية|Fiambrera de hierro
Grenade Juggler|Жонглёр гранатами|بهلوان القنابل|Malabarista de granadas
Swiss Cheese|Швейцарский сыр|جبن سويسري|Queso suizo
Thunderdome|Купол грома|قبة الرعد|Cúpula del trueno
Meteor Shower|Метеоритный дождь|زخات الشهب|Lluvia de meteoros
Saturn Rings|Кольца Сатурна|حلقات زحل|Anillos de Saturno
Shadow Clone|Теневой клон|نسخة الظل|Clon de sombra
Volcano|Вулкан|بركان|Volcán
Blizzard|Метель|عاصفة ثلجية|Ventisca
Demolition Derby|Гонки на выживание|سباق التحطيم|Derbi de demolición
Angel Wings|Крылья ангела|أجنحة ملاك|Alas de ángel
Cell Division|Деление клеток|انقسام الخلايا|División celular
Turbo Mode|Турборежим|وضع التيربو|Modo turbo
Vampire Lord|Лорд вампиров|سيد مصاصي الدماء|Señor vampiro
Bullet Storm Deluxe|Буря пуль делюкс|عاصفة رصاص فاخرة|Tormenta de balas deluxe
Comet Tail|Хвост кометы|ذيل المذنب|Cola de cometa
Spaghettification|Спагеттификация|التمدد السباغيتي|Espaguetización
Thor Hammer|Молот Тора|مطرقة ثور|Martillo de Thor
Infinite Ammo Glitch|Глюк бесконечных патронов|خلل الذخيرة اللانهائية|Truco de munición infinita
Superhero Cape|Плащ супергероя|عباءة البطل الخارق|Capa de superhéroe
Wyvern Roar|Рёв виверны|زئير الويفرن|Rugido de guiverno
Walking Castle|Ходячий замок|القلعة المتحركة|Castillo ambulante
Galaxy Brain|Галактический мозг|عقل المجرة|Cerebro galáctico
Big Bang|Большой взрыв|الانفجار العظيم|Big Bang
Rooftop God|Король крыш|ملك الأسطح|Rey de las azoteas
Final Boss|Финальный босс|الزعيم الأخير|Jefe final
Oiled Slide|Смазанный затвор|مزلاج مزيت|Corredera engrasada
Pebble Rounds|Пули-камешки|رصاص الحصى|Balas guijarro
Sport Socks|Спортивные носки|جوارب رياضية|Calcetines deportivos
Granola Bar|Батончик мюсли|لوح غرانولا|Barrita de granola
Bandana|Бандана|عصابة رأس|Bandana
Scope Cap|Крышка прицела|غطاء المنظار|Tapa de mira
Copper Jacket|Медная оболочка|غلاف نحاسي|Camisa de cobre
Tic Tac Rounds|Пули-драже|رصاص النعناع|Balas pastilla
Hot Pocket|Горячий пирожок|فطيرة ساخنة|Bolsillo caliente
Ice Pop|Фруктовый лёд|مثلجات بالعود|Polo de hielo
Static Sweater|Наэлектризованный свитер|كنزة مكهربة|Jersey estático
Spring Heels|Пружинные каблуки|كعب بنابض|Tacones de muelle
Bouncy Tip|Прыгучий наконечник|رأس نطاط|Punta saltarina
Long Breath|Долгий вдох|نفس طويل|Respiración larga
Lucky Sock|Счастливый носок|جورب الحظ|Calcetín de la suerte
Chunky Mag|Толстый магазин|مخزن ضخم|Cargador gordo
Wrist Brace|Напульсник|دعامة المعصم|Muñequera
Running Start|Разбег|انطلاقة سريعة|Carrerilla
Deep Breath|Глубокий вдох|نفس عميق|Respiración profunda
Opening Line|Вступительная фраза|الجملة الافتتاحية|Frase inicial
Mic Drop|Бросок микрофона|إسقاط الميكروفون|Micro al suelo
Puff Jacket|Дутая куртка|سترة منفوخة|Chaqueta acolchada
Cactus Shirt|Кактусовая рубашка|قميص الصبار|Camisa de cactus
Band-Aid Box|Коробка пластырей|علبة لصقات|Caja de tiritas
Juice Box|Пакетик сока|علبة عصير|Zumito
Streamer Rounds|Серпантин|رصاص الشرائط|Balas serpentina
Rainbow Paint|Радужная краска|طلاء قوس قزح|Pintura arcoíris
Wiggle Worm|Извилистый червяк|دودة متلوية|Gusano bailón
Slight Curve|Лёгкий изгиб|انحناء خفيف|Ligera curva
Bigger Boom|Бабах побольше|انفجار أكبر|Más pum
Mini Split|Мини-раскол|انقسام صغير|Minidivisión
Long Shot|Дальний выстрел|طلقة بعيدة|Tiro lejano
Short Range Special|Ближний бой|خاص بالمدى القصير|Especial de cerca
Spring Mag|Пружинный магазин|مخزن نابضي|Cargador de muelle
Turbo Laces|Турбошнурки|أربطة التيربو|Cordones turbo
Light Snack|Лёгкий перекус|وجبة خفيفة|Tentempié
Kickback Spring|Пружина отдачи|نابض الارتداد|Muelle de retroceso
Tough Skin|Крепкая кожа|جلد قاسٍ|Piel dura
Squishy Bullets|Мягкие пули|رصاص طري|Balas blanditas
Pinch of Salt|Щепотка соли|رشة ملح|Pizca de sal
Crit Sauce|Крит-соус|صلصة حرجة|Salsa crítica
Gym Membership|Абонемент в спортзал|اشتراك النادي الرياضي|Pase del gimnasio
Morning Jog|Утренняя пробежка|هرولة الصباح|Trote matutino
Hop Skip|Прыг-скок|نط وقفز|Brinco y salto
Cotton Candy|Сладкая вата|غزل البنات|Algodón de azúcar
Sharp Corners|Острые углы|زوايا حادة|Esquinas afiladas
Night Light|Ночник|ضوء ليلي|Luz de noche
Bottle Rocket|Бутылочная ракета|صاروخ الزجاجة|Cohete de botella
Growth Spurt|Скачок роста|طفرة نمو|Estirón
Boomerang Lite|Бумеранг лайт|بوميرانغ خفيف|Bumerán ligero
Spitball|Плевалка|كرة ورق|Bolita de papel
Pew Pew|Пиу-пиу|بيو بيو|Piu, piu
Two-Step|Два шага|خطوتان|Dos pasos
Elbow Grease|Усердие|جهد الذراع|Codo con codo
Pillow Fort|Крепость из подушек|حصن الوسائد|Fuerte de almohadas
Cool Breeze|Прохладный бриз|نسيم بارد|Brisa fresca
Matchstick|Спичка|عود ثقاب|Cerilla
Little Sparky|Искорка|شرارة صغيرة|Chispita
Mood Ring|Кольцо настроения|خاتم المزاج|Anillo del humor
Spare Change|Мелочь|فكة|Calderilla
Hornet Nest|Гнездо шершней|عش الدبابير|Nido de avispones
Magma Core|Магматическое ядро|نواة الصهارة|Núcleo de magma
Chilblains|Озноб|قشعريرة البرد|Sabañones
Arc Welder|Дуговая сварка|لحام القوس|Soldador de arco
Bank Shot|Выстрел от борта|طلقة مرتدة|Tiro a la banda
Hand Cannon|Ручная пушка|مدفع يدوي|Cañón de mano
Scout Rifle|Винтовка разведчика|بندقية الكشاف|Rifle de explorador
Burst Fire|Очередь|رشقة نارية|Ráfaga
Moon Boots|Луноходы|جزمة القمر|Botas lunares
Wall Runner|Бегущий по стенам|راكض الجدران|Corremuros
Medic Pack|Аптечка|حقيبة المسعف|Botiquín
Riot Vest|Жилет спецназа|سترة مكافحة الشغب|Chaleco antidisturbios
Leech Rounds|Пули-пиявки|رصاص العلق|Balas sanguijuela
Satellite|Спутник|قمر صناعي|Satélite
Firecracker|Петарда|مفرقعة|Petardo
Fork Bullets|Пули-вилки|رصاص الشوكة|Balas tenedor
Paraglider|Параплан|مظلة شراعية|Parapente
Ground Shaker|Сотрясатель земли|مزلزل الأرض|Sacudesuelos
Throwing Arm|Метательная рука|ذراع الرمي|Brazo lanzador
Hourglass|Песочные часы|ساعة رملية|Reloj de arena
Critical Thinking|Критическое мышление|تفكير نقدي|Pensamiento crítico
Hawk Eye|Глаз ястреба|عين الصقر|Ojo de halcón
Cornered Rat|Загнанная крыса|فأر محاصر|Rata acorralada
Sprint Shooter|Стрелок-спринтер|الرامي العدّاء|Tirador veloz
Statue Mode|Режим статуи|وضع التمثال|Modo estatua
Sky Sniper|Небесный снайпер|قناص السماء|Francotirador aéreo
Mag Finale|Финал магазина|ختام المخزن|Final de cargador
Grand Opening|Торжественное открытие|الافتتاح الكبير|Gran inauguración
Adrenaline Patch|Пластырь с адреналином|لصقة أدرينالين|Parche de adrenalina
Mosquito Bite|Комариный укус|لسعة بعوضة|Picadura de mosquito
Reload Burst|Всплеск при перезарядке|دفعة التلقيم|Estallido de recarga
Slingshot|Рогатка|مقلاع|Tirachinas
Gravity Shells|Гравитационные снаряды|قذائف الجاذبية|Proyectiles gravitatorios
Afterburner|Форсаж|الحارق اللاحق|Posquemador
Inflatable Ammo|Надувные патроны|ذخيرة منفوخة|Munición inflable
Scatter Pop|Россыпь хлопков|فرقعة متناثرة|Estallido disperso
Spark Plug|Свеча зажигания|شمعة إشعال|Bujía
Packing Peanuts|Пенопластовые шарики|حبيبات التغليف|Bolitas de embalaje
Iced Latte|Айс-латте|لاتيه مثلج|Café con hielo
Lucky Charm|Талисман|تميمة حظ|Amuleto
Tumbleweed|Перекати-поле|عشبة متدحرجة|Planta rodadora
Wasp Sting|Укус осы|لسعة دبور|Picadura de avispa
Slush Puppy|Ледяная кашица|عصير مثلج مجروش|Granizado
Campfire|Костёр|نار المخيم|Hoguera
Tesla Toy|Игрушка Теслы|لعبة تسلا|Juguete Tesla
Exit Wound|Навылет|نفاذ من الجهة الأخرى|Salida limpia
Pumped Up|Накачанный|متحمس|A tope
Mule Kick|Удар мула|ركلة البغل|Coz de mula
Shiny Badge|Блестящий значок|شارة لامعة|Insignia brillante
Hover Shoes|Парящие ботинки|حذاء طافٍ|Zapatos flotantes
Clown Car|Клоунская машина|سيارة المهرج|Coche de payasos
Moonwalk|Лунная походка|مشية القمر|Paso lunar
Small Fry|Мелюзга|صغير الحجم|Pececito
Pocket Rocket|Карманная ракета|صاروخ الجيب|Cohete de bolsillo
Night Owl|Полуночник|بومة الليل|Ave nocturna
Glacier Heart|Ледниковое сердце|قلب جليدي|Corazón glaciar
Hellfire Rounds|Адское пламя|رصاص اللهب الشديد|Balas de fuego infernal
Storm Cell|Грозовая туча|خلية عاصفة|Célula de tormenta
Mirror Ball|Зеркальный шар|كرة المرايا|Bola de espejos
Clever Bullets|Сообразительные пули|رصاص نبيه|Balas astutas
Heavy Artillery|Тяжёлая артиллерия|مدفعية ثقيلة|Artillería pesada
Branching Rounds|Ветвистые пули|رصاص متفرع|Balas ramificadas
Marksman|Меткий стрелок|رامٍ ماهر|Tirador
Double Barrel|Двустволка|ماسورة مزدوجة|Doble cañón
Ghost Pepper|Жгучий перец|فلفل الشبح|Chile fantasma
Orbit Station|Орбитальная станция|محطة مدارية|Estación orbital
Kevlar Suit|Кевларовый костюм|بدلة كيفلار|Traje de kevlar
Blood Pact|Клятва на крови|عهد الدم|Pacto de sangre
Feather Fall|Падение пером|سقوط الريشة|Caída de pluma
Meteor Boots|Ботинки-метеоры|حذاء النيزك|Botas meteoro
Flicker Step|Мерцающий шаг|خطوة وامضة|Paso parpadeante
Twin Turbo|Двойной турбо|تيربو مزدوج|Doble turbo
Finishing Move|Последний штрих|الضربة الحاسمة|Toque final
Saw Blades|Дисковые пилы|شفرات منشار|Hojas de sierra
Sparkler Finale|Финал с бенгальским огнём|ختام متلألئ|Final de bengalas
Supernova Lite|Сверхновая лайт|مستعر مخفف|Supernova ligera
Surprise Vest|Жилет-сюрприз|سترة المفاجأة|Chaleco sorpresa
Hand Grenade|Ручная граната|قنبلة يدوية|Granada de mano
Pocket Singularity|Карманная сингулярность|تفرد الجيب|Singularidad de bolsillo
Bunker Down|В укрытие|تحصّن|A cubierto
Freerunner|Фрираннер|عدّاء حر|Corredor libre
Eagle Dive|Пике орла|انقضاض النسر|Picado del águila
Final Countdown|Последний отсчёт|العد التنازلي الأخير|Cuenta atrás final
Shock Absorber|Амортизатор|ممتص الصدمات|Amortiguador
Starfish Genes|Гены морской звезды|جينات نجم البحر|Genes de estrella de mar
Boomerang Pro|Бумеранг про|بوميرانغ احترافي|Bumerán pro
Comet Rounds|Пули-кометы|رصاص المذنبات|Balas cometa
Balloon Animals|Звери из шариков|حيوانات البالون|Animales de globo
Cold Fusion|Холодный синтез|اندماج بارد|Fusión fría
Inferno Fan|Огненный веер|مروحة اللهب|Abanico infernal
Lucky Seven|Счастливая семёрка|السبعة المحظوظة|Siete de la suerte
Thick Skull|Крепкий лоб|جمجمة صلبة|Cabeza dura
Giant Growth|Гигантский рост|نمو عملاق|Crecimiento gigante
Tiny Terror|Маленький ужас|الرعب الصغير|Pequeño terror
Crown Jewel|Жемчужина короны|جوهرة التاج|Joya de la corona
Polar Vortex|Полярный вихрь|دوامة قطبية|Vórtice polar
Sun Spear|Копьё солнца|رمح الشمس|Lanza solar
Lightning Storm|Гроза|عاصفة برق|Tormenta eléctrica
Clockwork Heart|Заводное сердце|قلب ميكانيكي|Corazón mecánico
Hive Mind|Разум улья|عقل الخلية|Mente colmena
Rocket Barrage|Ракетный залп|وابل صواريخ|Lluvia de cohetes
Demolition Shells|Снаряды-разрушители|قذائف الهدم|Proyectiles de demolición
Phantom Sniper|Снайпер-фантом|القناص الشبح|Francotirador fantasma
Mirror Shield|Зеркальный щит|درع المرآة|Escudo espejo
Undying|Неумирающий|الذي لا يُهزم|Inmortal
Shrapnel Storm|Буря осколков|عاصفة شظايا|Tormenta de metralla
Skywalker|Небоход|سائر السماء|Caminacielos
Lead Rain|Свинцовый дождь|مطر الرصاص|Lluvia de plomo
Collector|Коллекционер|الجامع|Coleccionista
Blaze of Glory|Пламя славы|لهيب المجد|Llamarada de gloria
Armored Truck|Броневик|شاحنة مصفحة|Camión blindado
Glitter Bomb|Бомба с блёстками|قنبلة لامعة|Bomba de purpurina
Moon Gravity|Лунная гравитация|جاذبية القمر|Gravedad lunar
Spinning Blades|Вращающиеся лезвия|شفرات دوارة|Cuchillas giratorias
Count Rounds|Пули графа|رصاص الكونت|Balas del conde
Reload Blizzard|Метель перезарядки|عاصفة ثلج التلقيم|Ventisca de recarga
Mega Ground Pound|Мегаудар о землю|ضربة أرضية ضخمة|Megagolpe al suelo
Gun Toss Pro|Профи броска пушки|محترف رمي السلاح|Lanzaarmas pro
Ricochet King|Король рикошета|ملك الارتداد|Rey del rebote
Deadeye|Мёртвая точность|عين القناص|Ojo certero
Ice Dragon|Ледяной дракон|تنين الجليد|Dragón de hielo
Sun God|Повелитель солнца|سيد الشمس|Señor del sol
Zeus Bolt|Молния Зевса|صاعقة زيوس|Rayo de Zeus
Black Hole Gun|Пушка чёрных дыр|سلاح الثقب الأسود|Arma de agujeros negros
Hydra King|Король гидр|ملك الهيدرا|Rey hidra
Immortal|Бессмертный|الخالد|Eterno
Storm of Blades|Буря клинков|عاصفة النصال|Tormenta de hojas
Golden Gun|Золотая пушка|السلاح الذهبي|Arma dorada
Sky Rocketeer|Небесный ракетчик|صاروخي السماء|Cohetero celeste
Bullet Tornado|Торнадо пуль|إعصار الرصاص|Tornado de balas
Phantom King|Король фантомов|ملك الأشباح|Rey fantasma
Lucky Dragon|Дракон удачи|تنين الحظ|Dragón de la suerte
Titan|Титан|تيتان|Titán
Elemental Overlord|Владыка стихий|سيد العناصر|Señor de los elementos
Bullet Universe|Вселенная пуль|كون الرصاص|Universo de balas
God Mode|Режим чемпиона|وضع البطل الخارق|Modo supremo
Apocalypse|Апокалипсис|نهاية العالم|Apocalipsis
Time Lord|Повелитель времени|سيد الزمن|Señor del tiempo
Omega Sniper|Снайпер Омега|قناص أوميغا|Francotirador omega
Infinite Jumps|Бесконечные прыжки|قفزات لا نهائية|Saltos infinitos
Polished Casing|Отполированная гильза|غلاف مصقول|Casquillo pulido
Oiled Spring|Смазанная пружина|نابض مزيت|Muelle engrasado
Spare Shells|Запасные патроны|طلقات احتياطية|Cartuchos de repuesto
Comfy Socks|Удобные носки|جوارب مريحة|Calcetines cómodos
Trail Mix|Орешки в дорогу|مكسرات الرحلات|Mezcla de frutos secos
Chicken Soup|Куриный суп|حساء دجاج|Sopa de pollo
Paper Armor|Бумажная броня|درع ورقي|Armadura de papel
Squinting|Прищур|تضييق العينين|Ojos entrecerrados
Four-Leaf Sock|Носок с клевером|جورب البرسيم|Calcetín de trébol
Hot Sauce Packet|Пакетик острого соуса|كيس صلصة حارة|Sobre de picante
Slushie Rounds|Ледяные пули|رصاص مثلج|Balas de granizado
Rubber Tips|Резиновые наконечники|رؤوس مطاطية|Puntas de goma
Longer Strap|Длинный ремень|حزام أطول|Correa más larga
Stretch Routine|Растяжка|تمارين الإطالة|Estiramientos
Second Wind Gum|Жвачка второго дыхания|علكة النفس الثاني|Chicle de segundo aliento
Hockey Gear|Хоккейная форма|عتاد الهوكي|Equipo de hockey
Sharp Elbows|Острые локти|أكواع حادة|Codos afilados
Victory Snack|Победный перекус|وجبة النصر|Bocado de victoria
Bigger Pockets|Большие карманы|جيوب أكبر|Bolsillos grandes
Sneaker Grip|Цепкие кеды|قبضة الحذاء|Suela con agarre
Morning Coffee|Утренний кофе|قهوة الصباح|Café de la mañana
Tin Foil|Фольга|ورق قصدير|Papel de aluminio
Gravel Rounds|Гравийные пули|رصاص الحصباء|Balas de grava
Whistle Rounds|Свистящие пули|رصاص صافر|Balas silbantes
Brave Face|Храброе лицо|وجه شجاع|Cara valiente
Track Star|Звезда стадиона|نجم المضمار|Estrella de la pista
Hop Shot|Выстрел в прыжке|طلقة القفز|Tiro saltarín
Tiny Leech|Крошечная пиявка|علقة صغيرة|Sanguijuelita
Cheap Sights|Дешёвый прицел|مهداف رخيص|Mira barata
Warm-Up Lap|Разминочный круг|لفة إحماء|Vuelta de calentamiento
Tungsten Tips|Вольфрамовые наконечники|رؤوس تنغستن|Puntas de tungsteno
Turbo Trigger|Турбокурок|زناد التيربو|Gatillo turbo
Twin Barrels|Спаренные стволы|ماسورتان توأم|Cañones gemelos
Padded Hoodie|Утеплённая худи|هودي مبطن|Sudadera acolchada
Healing Hum|Лечебный напев|همهمة الشفاء|Tarareo curativo
Mosquito Rounds|Пули-комары|رصاص البعوض|Balas mosquito
Arcade Rounds|Аркадные пули|رصاص الأركيد|Balas de recreativa
Curveball|Кручёный мяч|كرة منحنية|Bola curva
Pop Rocks|Взрывная карамель|حلوى مفرقعة|Peta zetas
Fork Rounds|Раздвоенные пули|رصاص متشعب|Balas bifurcadas
Static Rounds|Статические пули|رصاص ساكن الشحنة|Balas estáticas
Chili Rounds|Пули чили|رصاص الفلفل|Balas de chile
Frost Rounds|Морозные пули|رصاص الصقيع|Balas de escarcha
Owl Vision|Совиное зрение|نظر البومة|Visión de búho
Trampoline Shoes|Ботинки-батуты|حذاء الترامبولين|Zapatos trampolín
Dash Pad|Плитка рывка|منصة الاندفاع|Plataforma de impulso
Spare Gun|Запасная пушка|سلاح احتياطي|Arma de repuesto
Cactus Hug|Объятия кактуса|عناق الصبار|Abrazo de cactus
Pocket Moon|Карманная луна|قمر الجيب|Luna de bolsillo
Paper Plane|Бумажный самолётик|طائرة ورق|Avión de papel
Adrenaline Shot|Заряд адреналина|جرعة أدرينالين|Chute de adrenalina
Rage Juice|Сок ярости|عصير الغضب|Zumo de furia
Slugger|Тяжёлый удар|الضارب القوي|Bateador
Nimble Fingers|Проворные пальцы|أصابع رشيقة|Dedos ágiles
Trick Ammo|Патроны с фокусом|ذخيرة الخدعة|Munición con truco
Return Policy|Правила возврата|سياسة الإرجاع|Política de devolución
Little Big Guy|Маленький здоровяк|الصغير الكبير|Pequeño grandullón
Armor-Piercing Core|Бронебойный сердечник|نواة خارقة للدروع|Núcleo perforante
Gatling Spin|Раскрутка гатлинга|دوران غاتلينغ|Giro Gatling
Buckshot Buddy|Друг-картечь|صديق الخرطوش|Amigo perdigón
Riot Plate|Бронепластина|صفيحة واقية|Placa antidisturbios
Troll Sweat|Пот тролля|عرق الترول|Sudor de trol
Bloodhound Rounds|Пули-ищейки|رصاص كلب الصيد|Balas sabueso
Firecracker Rounds|Пули-петарды|رصاص المفرقعات|Balas petardo
Static Cling|Прилипшая статика|التصاق ساكن|Electricidad pegajosa
Inferno Tips|Пылающие наконечники|رؤوس ملتهبة|Puntas ardientes
Deep Freeze Tips|Наконечники глубокой заморозки|رؤوس التجميد العميق|Puntas de congelador
Hydra Shells|Снаряды гидры|قذائف الهيدرا|Cartuchos hidra
Glue Grenades|Клеевые гранаты|قنابل غراء|Granadas de pegamento
Twin Moons|Две луны|القمران التوأم|Lunas gemelas
Sky Stroller|Небесная прогулка|متنزه السماء|Paseante celeste
Belly Flop|Плюх животом|سقطة البطن|Planchazo
Spiked Shell|Шипастый панцирь|صدفة شائكة|Caparazón con púas
Payday|День зарплаты|يوم الراتب|Día de paga
Finishing Style|Красивый финал|نهاية بأسلوب|Final con estilo
Rocket Rounds|Ракетные пули|رصاص صاروخي|Balas cohete
Snowball Rounds|Пули-снежки|رصاص كرات الثلج|Balas de nieve
Hand Howitzer|Ручная гаубица|هاوتزر يدوي|Obús de mano
Bullet Fountain|Фонтан пуль|نافورة رصاص|Fuente de balas
Fortress Body|Тело-крепость|جسد الحصن|Cuerpo fortaleza
Vampire Lord Rounds|Пули лорда вампиров|رصاص سيد مصاصي الدماء|Balas del señor vampiro
Storm Caller|Призыватель бури|مستدعي العاصفة|Invocatormentas
Mini Black Holes|Мини-чёрные дыры|ثقوب سوداء صغيرة|Miniagujeros negros
Carpet Bomber|Бомбардировщик|قاذفة القنابل|Bombardero
Orbit Ring|Орбитальное кольцо|حلقة المدار|Anillo orbital
Ashen Wings|Пепельные крылья|أجنحة الرماد|Alas de ceniza
Ninja Kit|Набор ниндзя|عدة النينجا|Kit ninja
Kill Ring|Кольцо победы|حلقة الإقصاء|Anillo de victoria
Thunder Thighs|Громовые ноги|ساقا الرعد|Piernas de trueno
Gilded Blaster|Позолоченный бластер|بلاستر مذهب|Bláster dorado
Lead Firehose|Свинцовый брандспойт|خرطوم الرصاص الكبير|Manguera de plomo
Titan Frame|Тело титана|هيكل التيتان|Cuerpo de titán
Big Think|Большая мысль|تفكير عميق|Gran idea
Falling Stars|Падающие звёзды|نجوم متساقطة|Estrellas fugaces
Swarm Queen|Королева роя|ملكة السرب|Reina del enjambre
Refuses To Die|Отказывается сдаваться|يرفض الاستسلام|Se niega a caer
Reality Bender|Искажающий реальность|محرف الواقع|Doblarrealidad
Apocalypse Gun|Пушка апокалипсиса|سلاح نهاية العالم|Arma del apocalipsis
Cosmic Giant|Космический великан|عملاق كوني|Gigante cósmico
Lord of Lightning|Властелин молний|سيد البرق|Señor del rayo
Buffed Barrel|Отшлифованный ствол|ماسورة ملمّعة|Cañón lustrado
Clicky Trigger|Щёлкающий курок|زناد نقّار|Gatillo clic
Extra Pouch|Дополнительный подсумок|جراب إضافي|Bolsa extra
Jogging Shoes|Кроссовки для бега|حذاء الهرولة|Zapatillas de trote
Hearty Breakfast|Сытный завтрак|فطور مشبع|Desayuno completo
Mint Leaves|Листья мяты|أوراق نعناع|Hojas de menta
Bike Helmet|Велошлем|خوذة دراجة|Casco de bici
Calm Breathing|Спокойное дыхание|تنفس هادئ|Respiración tranquila
Rabbit Foot|Кроличья лапка|قدم الأرنب|Pata de conejo
Pepper Flakes|Хлопья перца|رقائق فلفل|Copos de guindilla
Cold Shoulder|Холодный приём|معاملة باردة|Trato frío
Superball|Попрыгунчик|كرة خارقة|Superpelota
Skipping Rope|Скакалка|حبل القفز|Comba
Fizzy Pop|Газировка|مشروب غازي|Refresco
Prickly Jacket|Колючая куртка|سترة شائكة|Chaqueta espinosa
Halftime Orange|Апельсин в перерыве|برتقالة الاستراحة|Naranja del descanso
Fast Fingers|Быстрые пальцы|أصابع سريعة|Dedos veloces
Marble Rounds|Пули-шарики|رصاص الكرات الزجاجية|Balas canica
Zippy Rounds|Юркие пули|رصاص خاطف|Balas ligeras
Patience|Терпение|الصبر|Paciencia
Hustle|Напор|همّة|Empuje
Leap of Faith|Прыжок веры|قفزة الثقة|Salto de fe
Nibble Rounds|Кусачие пули|رصاص القضم|Balas mordisco
Forehead Finder|Искатель лбов|باحث الجباه|Buscafrentes
Big Lungs|Большие лёгкие|رئتان كبيرتان|Grandes pulmones
Push Rounds|Толкающие пули|رصاص الدفع|Balas empujón
Lucky Strike|Удачный удар|ضربة حظ|Golpe de suerte
Light Lunch|Лёгкий обед|غداء خفيف|Almuerzo ligero
Bottom Line|Итог|الخلاصة|Última línea
First Impression|Первое впечатление|الانطباع الأول|Primera impresión
Hot Lead|Горячий свинец|رصاص ساخن|Plomo caliente
Rapid Cycler|Скоростной цикл|دورة سريعة|Ciclo rápido
Side-by-Side|Бок о бок|جنبًا إلى جنب|Lado a lado
Hard Hat|Каска|خوذة عمل|Casco de obra
Herbal Tea|Травяной чай|شاي أعشاب|Infusión
Tick Rounds|Пули-клещи|رصاص القراد|Balas garrapata
Rubber Room|Резиновая комната|غرفة مطاطية|Sala de goma
Sniffer Rounds|Нюхачи|رصاص شمّام|Balas rastreadoras
Popcorn Rounds|Пули-попкорн|رصاص الفشار|Balas palomita
Splinter Rounds|Пули-занозы|رصاص الشظايا|Balas astilla
Zap Cap|Искрокепка|قبعة الصعق|Gorra chispa
Hot and Cold|Горячо-холодно|ساخن وبارد|Frío y calor
Sharpshooter Badge|Значок снайпера|شارة الرامي|Insignia de tirador
Astronaut Socks|Носки космонавта|جوارب رائد الفضاء|Calcetines de astronauta
Side Step|Шаг вбок|خطوة جانبية|Paso lateral
Boomerang Pistol|Пистолет-бумеранг|مسدس البوميرانغ|Pistola bumerán
Porcupine Coat|Шуба дикобраза|معطف النيص|Abrigo de puercoespín
Little Satellite|Маленький спутник|قمر صناعي صغير|Satelitito
Hang Glider|Дельтаплан|طائرة معلقة|Ala delta
Second Breath|Новый вдох|نفَس جديد|Nuevo aliento
Cornered Cat|Загнанный кот|قط محاصر|Gato acorralado
Baseball Bat Rounds|Пули-биты|رصاص مضرب البيسبول|Balas bate
Mag Dump|Весь магазин|إفراغ المخزن|Vaciar el cargador
Wiggle Rounds|Виляющие пули|رصاص متلوٍّ|Balas serpenteantes
Boomerang Rounds|Пули-бумеранги|رصاص البوميرانغ|Balas bumerán
Late Bloomer|Поздний цветок|متأخر التفتح|Flor tardía
Tar Rounds|Дегтярные пули|رصاص القطران|Balas de alquitrán
Penetrator Rounds|Пробивные пули|رصاص نافذ|Balas penetrantes
Chaingun Motor|Мотор пулемёта|محرك الرشاش|Motor de ametralladora
Scattergun|Разброс|سلاح النثر|Escopeta dispersa
Bulletproof Vest|Бронежилет|سترة واقية|Chaleco antibalas
Lizard Tail|Хвост ящерицы|ذيل السحلية|Cola de lagarto
Laser-Guided Lead|Свинец с наведением|رصاص موجه بالليزر|Plomo guiado por láser
Grenade Tips|Гранатные наконечники|رؤوس قنابل|Puntas granada
Tesla Rounds|Пули Теслы|رصاص تسلا|Balas Tesla
Napalm Rounds|Пламенные пули|رصاص النار اللاصقة|Balas de fuego pegajoso
Glacier Rounds|Ледниковые пули|رصاص الجليد|Balas glaciar
Shrapnel Shells|Осколочные снаряды|قذائف الشظايا|Proyectiles de metralla
Cluster Pops|Гроздья хлопков|فرقعات عنقودية|Racimos de estallidos
Moon Pair|Пара лун|زوج أقمار|Par de lunas
Sky Dancer|Небесный танцор|راقص السماء|Bailarín del cielo
Meteor Drop|Падение метеора|سقوط النيزك|Caída de meteoro
Hedgehog Armor|Ежиная броня|درع القنفذ|Armadura de erizo
Four-Leaf Rounds|Клеверные пули|رصاص البرسيم|Balas trébol
Coup de Grace|Завершающий удар|ضربة الختام|Golpe de gracia
Afterburner Rounds|Форсажные пули|رصاص الحارق اللاحق|Balas posquemador
Rolling Snowball|Катящийся снежок|كرة ثلج متدحرجة|Bola de nieve rodante
Big Iron|Большое железо|الحديد الكبير|Gran hierro
Bullet Sprinkler|Пулевая поливалка|رشاش مائي بالرصاص|Aspersor de balas
Castle Walls|Стены замка|أسوار القلعة|Murallas
Count Dracula|Граф Дракула|الكونت دراكولا|Conde Drácula
Thunderhead|Грозовой фронт|سحابة رعدية|Nubarrón
Sinkhole Rounds|Пули-провалы|رصاص الحفر الانهدامية|Balas socavón
Bomb Bay|Бомбовый отсек|حجرة القنابل|Compuerta de bombas
Solar System|Солнечная система|النظام الشمسي|Sistema solar
Firebird|Жар-птица|طائر النار|Pájaro de fuego
Shadow Step|Шаг в тень|خطوة الظل|Paso sombrío
Death Blossom|Роковой цветок|الزهرة القاضية|Flor fatal
Spring Legs|Ноги-пружины|ساقان نابضيتان|Piernas de muelle
Hand of God|Рука судьбы|يد القدر|Mano del destino
Lead Typhoon|Свинцовый тайфун|إعصار من رصاص|Tifón de plomo
Colossus|Колосс|العملاق|Coloso
All-Seeing Eye|Всевидящее око|العين البصيرة|Ojo que todo lo ve
Asteroid Belt|Пояс астероидов|حزام الكويكبات|Cinturón de asteroides
Bee Swarm|Пчелиный рой|سرب نحل|Enjambre de abejas
Immortal Soul|Бессмертная душа|روح خالدة|Alma inmortal
Universe Breaker|Разрушитель вселенных|محطم الكون|Rompeuniversos
Doomsday Device|Машина судного дня|آلة يوم الحسم|Máquina del fin
Mountain King|Горный король|ملك الجبل|Rey de la montaña
Storm God|Властелин бури|سيد العاصفة|Señor de la tormenta
Pocket Knife|Карманный нож|سكين جيب|Navaja
Butter Knife|Нож для масла|سكين زبدة|Cuchillo de untar
Whetstone|Точильный камень|حجر شحذ|Piedra de afilar
Long Handle|Длинная рукоять|مقبض طويل|Mango largo
Pepperoni Rounds|Пули-пепперони|رصاص البيبروني|Balas de pepperoni
Tap Dance|Чечётка|رقصة النقر|Claqué
Gumball Ammo|Жвачки-шарики|ذخيرة كرات العلكة|Munición de chicle
Double A|Пальчиковая батарейка|بطارية AA|Pila AA
Cardboard Armor|Картонная броня|درع كرتوني|Armadura de cartón
Multivitamin|Мультивитамин|فيتامينات متعددة|Multivitamina
Apple a Day|Яблоко в день|تفاحة كل يوم|Una manzana al día
Red Dot|Красная точка|النقطة الحمراء|Punto rojo
Horseshoe|Подкова|حدوة حصان|Herradura
Matchstick Rounds|Пули-спички|رصاص عيدان الثقاب|Balas cerilla
Popsicle Rounds|Пули-эскимо|رصاص المثلجات|Balas de polo
Pogo Socks|Прыгучие носки|جوارب القفز|Calcetines saltarines
Deep Pockets|Глубокие карманы|جيوب عميقة|Bolsillos hondos
Oiled Hinges|Смазанные петли|مفصلات مزيتة|Bisagras engrasadas
Thistle Vest|Жилет из чертополоха|سترة الشوك|Chaleco de cardo
Victory Cookie|Победное печенье|كعكة النصر|Galleta de victoria
Feather Tips|Перьевые наконечники|رؤوس ريشية|Puntas de pluma
Pinpoint Rounds|Точечные пули|رصاص دقيق|Balas precisas
Sneaky Rounds|Коварные пули|رصاص متسلل|Balas furtivas
Far Flung|Далеко-далеко|بعيد المدى|Muy lejos
Training Wheels|Тренировочные колёсики|عجلات التدريب|Ruedines
Picnic Basket|Корзинка для пикника|سلة نزهة|Cesta de pícnic
Chunky Rounds|Толстые пули|رصاص سمين|Balas gordas
Shove Rounds|Пихающие пули|رصاص الدفش|Balas empujadoras
Turtle Wax|Воск для панциря|شمع السلحفاة|Cera de tortuga
Kite String|Нить змея|خيط الطائرة الورقية|Hilo de cometa
Soda Pop|Лимонад|صودا|Gaseosa
Tiny Teeth|Маленькие зубки|أسنان صغيرة|Dientecitos
Lucky Dice|Счастливые кубики|نرد الحظ|Dados de la suerte
Stubborn|Упрямец|عنيد|Testarudo
Sunday Stroll|Воскресная прогулка|نزهة العطلة|Paseo dominical
Statue Pose|Поза статуи|وضعية التمثال|Pose de estatua
Kangaroo Kick|Удар кенгуру|ركلة الكنغر|Patada de canguro
Curtain Call|Выход на поклон|تحية الختام|Saludo final
Opening Night|Премьера|ليلة الافتتاح|Noche de estreno
Hot Cocoa|Горячее какао|كاكاو ساخن|Chocolate caliente
Pocket Fan|Карманный вентилятор|مروحة الجيب|Ventilador de bolsillo
Grip Tape|Шкурка для хвата|شريط التثبيت|Cinta de agarre
Shin Guards|Щитки|واقيات الساق|Espinilleras
Night Vision|Ночное зрение|رؤية ليلية|Visión nocturna
Brass Knuckles|Медный кулак|قبضة نحاسية|Puño de latón
Mini Trampoline|Мини-батут|ترامبولين صغير|Minitrampolín
Coffee Beans|Кофейные зёрна|حبوب قهوة|Granos de café
Clean Barrel|Чистый ствол|ماسورة نظيفة|Cañón limpio
Puddle Jumper|Прыг через лужи|قافز البرك|Saltacharcos
Rubber Duck|Резиновая уточка|بطة مطاطية|Patito de goma
Weighted Rounds|Утяжелённые пули|رصاص موزون|Balas lastradas
Spicy Wings|Острые крылышки|أجنحة دجاج حارة|Alitas ardientes
Cool Head|Холодная голова|رأس بارد|Cabeza fría
Sticky Note|Стикер|ورقة لاصقة|Nota adhesiva
Warm Socks|Тёплые носки|جوارب دافئة|Calcetines calentitos
Nimble Toes|Проворные ножки|أقدام رشيقة|Pies ágiles
Pointy Bits|Острые кусочки|أطراف مدببة|Trocitos puntiagudos
Mini Missile|Мини-ракета|صاروخ صغير|Minimisil
Gravel Grip|Хват на гравии|ثبات على الحصى|Agarre de grava
Rhino Hide|Шкура носорога|جلد وحيد القرن|Piel de rinoceronte
Combat Knife|Боевой нож|سكين قتالي|Cuchillo de combate
Butcher Cleaver|Мясницкий тесак|ساطور الجزار|Cuchilla de carnicero
Turbo Shells|Турбоснаряды|قذائف التيربو|Cartuchos turbo
Quick Burst|Быстрая очередь|رشقة سريعة|Ráfaga rápida
Wool Sweater|Шерстяной свитер|كنزة صوف|Jersey de lana
Chicken Noodle|Куриная лапша|شعيرية الدجاج|Fideos con pollo
Leech Lord|Король пиявок|سيد العلق|Señor sanguijuela
Pinball Rounds|Пули-пинбол|رصاص البينبول|Balas pinball
Bloodhound Nose|Нюх ищейки|أنف كلب الأثر|Olfato de sabueso
Cherry Bombs|Вишнёвые бомбочки|قنابل الكرز|Bombas cereza
Twig Rounds|Пули-веточки|رصاص الأغصان|Balas ramita
Jumper Cables|Провода для прикуривания|كابلات التشغيل|Pinzas de batería
Habanero Rounds|Пули хабанеро|رصاص الهابانيرو|Balas de habanero
Snow Cone Rounds|Снежные рожки|رصاص الثلج المبشور|Balas de raspado
Eagle Eye|Орлиный глаз|عين النسر|Ojo de águila
Pogo Legs|Прыгучие ноги|ساقا القفز|Piernas saltarinas
Rocket Skates|Ракетные ролики|زلاجات صاروخية|Patines cohete
Juggling Act|Жонглирование|عرض الخفة|Número de malabares
Briar Patch|Терновый куст|أجمة شوك|Zarzal
Moonlet|Лунка|قُمير|Lunita
Parachute Pack|Парашютный ранец|حقيبة مظلة|Mochila paracaídas
Cheerleader|Чирлидер|مشجع|Animador
Hothead|Горячая голова|سريع الغضب|Cabeza caliente
Wrecking Rounds|Сокрушающие пули|رصاص التحطيم|Balas demoledoras
Tactical Reload|Тактическая перезарядка|تلقيم تكتيكي|Recarga táctica
Squiggle Rounds|Пули-закорючки|رصاص متعرج|Balas garabato
Yo-Yo Rounds|Пули йо-йо|رصاص اليويو|Balas yoyó
Big Bones|Широкая кость|عظام كبيرة|Huesos grandes
Gum Rounds|Жвачные пули|رصاص العلكة|Balas de goma de mascar
Ricochet Ace|Ас рикошета|بارع الارتداد|As del rebote
Shotgun Shells|Патроны для дробовика|خراطيش|Cartuchos de escopeta
Bellows Chest|Грудь как мехи|صدر كالمنفاخ|Pecho de fuelle
Iron Stomach|Железный желудок|معدة حديدية|Estómago de hierro
Hit and Run|Бей и беги|اضرب واهرب|Golpea y corre
Camper Chair|Кресло кемпера|كرسي المخيم|Silla de campero
High Flyer|Высоко летаю|المحلّق عاليًا|Alto vuelo
Clutch Shot|Решающий выстрел|طلقة حاسمة|Tiro decisivo
Strong Start|Сильное начало|بداية قوية|Buen comienzo
Ring of Eight|Кольцо восьми|حلقة الثمانية|Anillo de ocho
Shell Shock|Встряска|هزّة القذيفة|Sacudida
Dandelion Rounds|Пули-одуванчики|رصاص الهندباء|Balas diente de león
Lucky Clover|Счастливый клевер|برسيم الحظ|Trébol de la suerte
Featherweight Frame|Невесомый корпус|هيكل خفيف|Cuerpo ligero
Spiked Collar|Шипастый ошейник|طوق شائك|Collar de púas
Scope Creep|Растущий прицел|منظار متوسع|Mira creciente
Double Mag|Двойной магазин|مخزن مزدوج|Cargador doble
Hornet Rounds|Пули-шершни|رصاص الدبابير|Balas avispón
Puff Rounds|Пушистые пули|رصاص منفوش|Balas esponjosas
Sizzle Steak|Шипящий стейк|ستيك يئز|Filete chisporroteante
Brain Freeze|Заморозка мозга|تجمد الدماغ|Cerebro congelado
Pocket Storm|Карманная буря|عاصفة الجيب|Tormenta de bolsillo
Moon Watcher|Наблюдатель луны|مراقب القمر|Vigía lunar
Scrappy|Драчун|مشاكس|Peleón
Bounce House|Надувной домик|بيت النطاط|Casa hinchable
Playground Ball|Мяч с площадки|كرة الملعب|Balón de patio
Machete|Мачете|منجل ماشيتي|Machete
Twin Daggers|Парные кинжалы|خنجران توأمان|Dagas gemelas
Heavy Swing|Тяжёлый взмах|ضربة ثقيلة|Golpe pesado
Depleted Core|Обеднённый сердечник|نواة منضبة|Núcleo empobrecido
Spin-Up Motor|Раскрутка мотора|محرك التدوير|Motor en marcha
Triple Barrel|Три ствола|ماسورة ثلاثية|Triple cañón
Ceramic Plates|Керамические пластины|ألواح سيراميك|Placas cerámicas
Wolverine Blood|Кровь росомахи|دم الولفرين|Sangre de glotón
Vampire Bite|Укус вампира|عضة مصاص الدماء|Mordisco de vampiro
Seeker Swarm|Рой искателей|سرب المتعقبات|Enjambre buscador
Dynamite Tips|Динамитные наконечники|رؤوس ديناميت|Puntas de dinamita
Spark Welder|Искровая сварка|لحّام الشرر|Soldador de chispas
Magma Rounds|Пули из магмы|رصاص الصهارة|Balas de magma
Permafrost|Вечная мерзлота|جليد دائم|Permafrost
Fractal Rounds|Фрактальные пули|رصاص كسيري|Balas fractales
Mine Layer|Минёр|زارع الألغام|Ponedor de minas
Binary Star|Двойная звезда|نجم ثنائي|Estrella binaria
Cloud Hopper|Прыг по облакам|قافز الغيوم|Saltanubes
Anvil Drop|Бросок наковальни|سقوط السندان|Caída de yunque
Cactus Armor|Кактусовая броня|درع الصبار|Armadura de cactus
Big Payout|Крупный выигрыш|ربح كبير|Gran recompensa
Trophy Hunter|Охотник за трофеями|صائد الجوائز|Cazatrofeos
Ion Thrusters|Ионные двигатели|دافعات أيونية|Propulsores iónicos
Avalanche Rounds|Лавинные пули|رصاص الانهيار|Balas avalancha
Blink Boots|Ботинки-блинк|حذاء الوميض|Botas de parpadeo
Twin Toss|Двойной бросок|رمية مزدوجة|Doble lanzamiento
Fire Ring|Огненное кольцо|حلقة نار|Anillo de fuego
Pocket Black Hole|Карманная чёрная дыра|ثقب أسود للجيب|Agujero negro de bolsillo
Phantom Bullets|Призрачные пули|رصاص الأطياف|Balas etéreas
Final Word|Последнее слово|الكلمة الأخيرة|Última palabra
Bulldozer|Бульдозер|جرافة|Buldócer
Long Gun|Длинная пушка|سلاح طويل|Arma larga
Blood Rage|Кровавая ярость|غضب الدم|Furia roja
Hang Time|Зависание|زمن التعليق|Tiempo en el aire
Kill Snack|Перекус победителя|وجبة الإقصاء|Tentempié del vencedor
Thunder Clap|Раскат грома|قصف الرعد|Trueno
Goo Rounds|Слизистые пули|رصاص لزج|Balas viscosas
Crock Pot|Горшочек|قدر فخاري|Olla de barro
Cryo Shells|Криоснаряды|قذائف التبريد|Cartuchos criogénicos
Comeback Kid|Мастер камбэков|فتى العودة|Rey de la remontada
Katana|Катана|كاتانا|Katana
Chainsaw Blade|Лезвие бензопилы|شفرة منشار آلي|Hoja de motosierra
Siege Gun|Осадная пушка|مدفع الحصار|Cañón de asedio
Lead Rainstorm|Свинцовый ливень|عاصفة مطر الرصاص|Aguacero de plomo
Bunker Body|Тело-бункер|جسد المخبأ|Cuerpo búnker
Blood Moon|Кровавая луна|القمر الأحمر|Luna roja
Thunder Dome|Грозовой купол|قبة العاصفة|Domo del trueno
Event Rounds|Пули горизонта|رصاص الأفق|Balas del horizonte
Airstrike|Авиаудар|ضربة جوية|Ataque aéreo
Asteroid Ring|Кольцо астероидов|حلقة الكويكبات|Anillo de asteroides
Solar Lance|Солнечное копьё|حربة الشمس|Pica solar
Ghost Walker|Призрачный ходок|السائر الشبح|Caminante fantasma
Supernova Kill|Победная сверхновая|إقصاء المستعر|Supernova triunfal
Grasshopper Legs|Ноги кузнечика|ساقا الجندب|Patas de saltamontes
Prism Rounds|Пули-призмы|رصاص المنشور|Balas prisma
Ice Age|Ледниковый период|العصر الجليدي|Edad de hielo
Railcannon|Рельсовая пушка|مدفع السكة|Gran cañón de riel
Hydra Gun|Пушка гидры|سلاح الهيدرا|Arma hidra
Mirror Armor|Зеркальная броня|درع المرايا|Armadura espejo
Berserker Blood|Кровь берсерка|دم الهائج|Sangre de berserker
Storm Front|Штормовой фронт|جبهة العاصفة|Frente de tormenta
Cannonball Run|Забег ядра|جولة القذيفة|Carrera bala de cañón
Jet Stream|Струйное течение|تيار نفاث|Corriente en chorro
Executioner Axe|Тяжёлый топор|الفأس العظيمة|Hacha del verdugo
Dragon Fang|Клык дракона|ناب التنين|Colmillo de dragón
Midas Barrel|Ствол Мидаса|ماسورة ميداس|Cañón de Midas
Bullet Blizzard|Пулевая метель|عاصفة ثلج الرصاص|Ventisca de balas
Living Fortress|Живая крепость|حصن حي|Fortaleza viviente
Omniscient Rounds|Всезнающие пули|رصاص عليم|Balas sabelotodo
Starfall|Звездопад|تساقط النجوم|Lluvia de estrellas
Moon Swarm|Рой лун|سرب الأقمار|Enjambre de lunas
Eternal Life|Вечная жизнь|حياة أبدية|Vida eterna
Hellfire|Адский огонь|لهب الجحيم|Fuego infernal
Kelvin Zero|Ноль по Кельвину|صفر كلفن|Cero Kelvin
Plasma Blade|Плазменный клинок|نصل البلازما|Hoja de plasma
Galaxy Gun|Галактическая пушка|سلاح المجرة|Arma galáctica
Armageddon|Армагеддон|هرمجدون|Armagedón
Titan King|Король титанов|ملك التيتان|Rey titán
Zeus Mode|Режим Зевса|وضع زيوس|Modo Zeus
Bullet God|Король пуль|ملك الرصاص|Rey de las balas
Gladiator|Гладиатор|مصارع روماني|Gladiador
Meat Grinder|Мясорубка|مفرمة|Trituradora
Samurai Soul|Душа самурая|روح الساموراي|Alma de samurái
Sky Fortress|Небесная крепость|حصن السماء|Fortaleza celeste
Thousand Cuts|Тысяча порезов|ألف ضربة|Mil cortes
Sharpened Edge|Заточенная кромка|حافة مسنونة|Filo afilado
Featherweight Blade|Невесомый клинок|نصل خفيف|Hoja ligera
Rubber Soles|Резиновые подошвы|نعال مطاطية|Suelas de goma
Copper Tips|Медные наконечники|رؤوس نحاسية|Puntas de cobre
Spare Clip|Запасная обойма|مشط احتياطي|Peine de repuesto
Double Espresso|Двойной эспрессо|إسبريسو مزدوج|Doble expreso
Wind Sock|Ветроуказатель|جورب الريح|Manga de viento
First Aid Tin|Жестяная аптечка|علبة إسعاف|Lata de primeros auxilios
Elbow Pads|Налокотники|واقيات المرفق|Coderas
Horseshoe Charm|Подвеска-подкова|تعليقة الحدوة|Amuleto de herradura
Tight Choke|Узкий чок|خانق ضيق|Estrangulador ajustado
Long Fuse|Длинный фитиль|فتيل طويل|Mecha larga
Shove Shells|Снаряды-толкачи|قذائف الدفع|Cartuchos empujón
Speed Loader Grip|Рукоять скорозарядника|مقبض الملقم السريع|Empuñadura de carga rápida
Protein Bar|Протеиновый батончик|لوح بروتين|Barrita de proteínas
Spring Laces|Пружинные шнурки|أربطة نابضية|Cordones de muelle
Calm Lungs|Спокойные лёгкие|رئتان هادئتان|Pulmones en calma
Knuckle Dusters|Крепкий кулак|قبضة صلبة|Puño americano
Four-Leaf Lint|Клеверный пушок|وبر البرسيم|Pelusa de trébol
Fast Feet|Быстрые ноги|قدمان سريعتان|Pies rápidos
Heated Tip|Нагретый наконечник|رأس مسخّن|Punta caliente
Chilled Tip|Охлаждённый наконечник|رأس مبرّد|Punta helada
Velocity Rounds|Скоростные пули|رصاص السرعة|Balas de velocidad
Leather Hide|Дублёная кожа|جلد مدبوغ|Piel curtida
Extra Breath|Лишний вдох|نفس إضافي|Aliento extra
Snap Shot|Моментальный выстрел|طلقة خاطفة|Tiro instantáneo
Final Round|Последний патрон|الطلقة الأخيرة|Última bala
Tiny Orb|Крошечный шар|كرة ضئيلة|Orbe diminuto
Quick Draw|Быстрый выхват|سحب سريع|Desenfunde rápido
Ninja Training|Тренировка ниндзя|تدريب النينجا|Entrenamiento ninja
Serrated Edge|Зубчатое лезвие|حافة مسننة|Filo dentado
Sniper Nest|Гнездо снайпера|عش القناص|Nido de francotirador
Spray Paint|Баллончик с краской|رذاذ الطلاء|Pintura en aerosol
Ricochet Kit|Набор для рикошета|عدة الارتداد|Kit de rebote
Drill Rounds|Пули-свёрла|رصاص المثقاب|Balas taladro
Heat Seeker Lite|Искатель тепла лайт|باحث حرارة مخفف|Buscador térmico ligero
Mini Fuse|Мини-фитиль|فتيل صغير|Minimecha
Static Charge|Статический заряд|شحنة ساكنة|Carga estática
Frostbite Rounds|Обмораживающие пули|رصاص لسعة الصقيع|Balas congelantes
Ember Rounds|Тлеющие пули|رصاص الجمر|Balas de ascuas
Bloodsucker Slugs|Пули-кровососы|رصاص مصّاص|Balas chupasangre
Iron Gut|Железный пресс|أحشاء من حديد|Tripas de hierro
Kevlar Lining|Кевларовая подкладка|بطانة كيفلار|Forro de kevlar
Rabbit Feet|Кроличьи лапы|أقدام الأرنب|Patas de conejo
Rocket Sneakers|Ракетные кеды|حذاء رياضي صاروخي|Zapatillas cohete
Crater Hoppers|Прыгуны по кратерам|قافزات الفوهات|Saltacráteres
Fast Mags|Быстрые магазины|مخازن سريعة|Cargadores rápidos
Trigger Spring|Пружина курка|نابض الزناد|Muelle del gatillo
Pointy Bullets|Острые наконечники|رصاص مدبب|Balas puntiagudas
Thorn Vest|Шипастый жилет|سترة شائكة صلبة|Chaleco de espinas
Medic Pouch|Сумка медика|جراب المسعف|Bolsa de médico
Homecoming Rounds|Пули-домоседы|رصاص العودة|Balas de regreso
Streamer Cannon|Пушка-серпантин|مدفع الشرائط|Cañón de serpentinas
Pressure Point|Болевая точка|نقطة ضغط|Punto de presión
Blade Dancer|Танцор с клинком|راقص النصل|Bailarín de hojas
Bleeding Edge|Острие прогресса|الحافة المتقدمة|Vanguardia
Long Reach|Длинные руки|وصول بعيد|Largo alcance
Double Trouble|Двойная беда|مشكلة مزدوجة|Doble problema
Splitter Caps|Раскалывающие капсюли|كبسولات التقسيم|Cápsulas divisoras
Plasma Torch|Плазменный резак|مشعل بلازما|Soplete de plasma
Trampoline Fort|Батутная крепость|حصن الترامبولين|Fuerte trampolín
Plummet Shells|Падающие снаряды|قذائف هاوية|Proyectiles en picado
Turbo Mag|Турбомагазин|مخزن التيربو|Cargador turbo
Ice Skin|Ледяная кожа|جلد الجليد|Piel de hielo
Fire Walker|Идущий по огню|السائر على النار|Caminafuegos
Nosferatu Rounds|Пули Носферату|رصاص نوسفيراتو|Balas Nosferatu
Cloud Step|Шаг по облаку|خطوة الغيمة|Paso de nube
Cannon Arm|Рука-пушка|ذراع المدفع|Brazo cañón
Hunter Scope|Прицел охотника|منظار الصياد|Mira de cazador
Spinning Moons|Кружащие луны|أقمار دوارة|Lunas giratorias
Battle Medic|Боевой медик|مسعف المعركة|Médico de batalla
Sprint Gunner|Стрелок на бегу|رامي العدو السريع|Artillero veloz
Sky Shooter|Небесный стрелок|رامي السماء|Tirador celeste
Camper Kit|Набор кемпера|عدة المتربص|Kit de campero
Frost Fang|Ледяной клык|ناب الصقيع|Colmillo helado
Storm Blade|Клинок бури|نصل العاصفة|Hoja de tormenta
Wave Master|Мастер волн|سيد الموجات|Maestro de ondas
Sky Splitter|Рассекатель небес|شاقّ السماء|Partecielos
Meteor Slugs|Метеорные пули|رصاص النيازك|Balas meteoro
Blizzard Core|Сердце метели|قلب العاصفة الثلجية|Núcleo de ventisca
Inferno Mag|Пылающий магазин|مخزن اللهب|Cargador infernal
Spectre Slugs|Пули-духи|رصاص الشبح الثقيل|Balas espectrales
Titan Plating|Титановая броня|تصفيح التيتان|Blindaje de titán
Hyper Legs|Гиперноги|ساقان خارقتان|Hiperpiernas
Frag Rain|Дождь осколков|مطر الشظايا|Lluvia de fragmentos
Crimson Eclipse|Багровое затмение|كسوف قرمزي|Eclipse carmesí
Clockwork Gun|Заводная пушка|سلاح ميكانيكي|Arma de relojería
Magnet Field|Магнитное поле|حقل مغناطيسي|Campo magnético
Void Edge|Лезвие пустоты|حافة الفراغ|Filo del vacío
Reaper Scythe|Коса жнеца|منجل الحاصد|Guadaña segadora
Wolf Pack|Волчья стая|قطيع الذئاب|Manada de lobos
Sun Cannon|Солнечная пушка|مدفع الشمس|Cañón solar
Arctic Fortress|Арктическая крепость|حصن القطب|Fortaleza ártica
Lightning Lord|Лорд молний|أمير البرق|Amo del rayo
Pegasus Boots|Сапоги Пегаса|حذاء بيغاسوس|Botas de Pegaso
Golden Arsenal|Золотой арсенал|ترسانة ذهبية|Arsenal dorado
Sword Saint|Святой меча|حكيم السيف|Santo de la espada
Infinity Gauntlet|Перчатка бесконечности|قفاز اللانهاية|Guantelete infinito
Black Sun|Чёрное солнце|الشمس السوداء|Sol negro
Omega Swarm|Рой Омега|سرب أوميغا|Enjambre omega
Pocket Shield|Карманный щит|درع الجيب|Escudo de bolsillo
Sidestep|Уклон в сторону|تفادٍ جانبي|Esquiva lateral
Spiky Mirror|Шипастое зеркало|مرآة شائكة|Espejo con púas
Hot Streak|Полоса удачи|سلسلة موفقة|Racha caliente
Pep Pills|Бодрящие леденцы|حلوى النشاط|Caramelos de energía
Head Stomper|Прыжок на голову|داعس الرؤوس|Pisacabezas
Hop Pop|Прыг-хлоп|نطة وفرقعة|Salto y pum
Chill Breeze|Зябкий ветерок|نسمة قارسة|Brisa helada
Hot Feet|Горячие пятки|أقدام ساخنة|Pies calientes
Fifth Round|Пятый патрон|الطلقة الخامسة|Quinta bala
Finisher|Финишёр|المُنهي|Rematador
Static Crits|Статические криты|ضربات حرجة ساكنة|Críticos estáticos
Chameleon Patch|Нашивка хамелеона|رقعة الحرباء|Parche camaleón
Packing Foam|Упаковочная пена|رغوة تغليف|Espuma de embalaje
Quick Feet|Шустрые ноги|قدمان خفيفتان|Pies ligeros
Prickly Vest|Колючий жилет|صدرية شوكية|Chaleco espinoso
Warm Up|Разминка|إحماء|Calentamiento
Sugar Rush|Сахарный прилив|اندفاع السكر|Subidón de azúcar
Heavy Heels|Тяжёлые каблуки|كعوب ثقيلة|Tacones pesados
Puff Jump|Пышный прыжок|قفزة منفوخة|Salto esponjoso
Frosty Breath|Морозное дыхание|نفس متجمد|Aliento helado
Matchstick Soles|Подошвы-спички|نعال الثقاب|Suelas de cerilla
Victory Reload|Победная перезарядка|تلقيم النصر|Recarga de victoria
Shoulder Bump|Толчок плечом|دفعة كتف|Empujón de hombro
Crit Sparker|Искритель|مُشعل الضربات الحرجة|Chispa crítica
Mercy Rule|Правило милосердия|قاعدة الرحمة|Regla de piedad
Landmine Kit|Набор мин|عدة الألغام|Kit de minas
Barrier Belt|Пояс-барьер|حزام الحاجز|Cinturón barrera
Matador|Матадор|ماتادور|Matador
Mirror Coat|Зеркальный плащ|معطف المرآة|Abrigo espejo
Snowball Effect|Эффект снежного кома|تأثير كرة الثلج|Efecto bola de nieve
Fight or Flight|Бей или беги|قاتل أو اهرب|Lucha o huye
Skull Crushers|Крепкие каблуки|محطمات الخوذ|Rompecascos
Thunder Hop|Громовой прыжок|قفزة الرعد|Salto trueno
Winter Coat|Зимнее пальто|معطف شتوي|Abrigo de invierno
Arsonist Boots|Пылающие ботинки|حذاء ملتهب|Botas ardientes
Fist of Five|Кулак пяти|قبضة الخمسة|Puño de cinco
Guillotine Rounds|Пули-гильотины|رصاص المقصلة|Balas guillotina
Crit Conductor|Проводник критов|موصل الضربات الحرجة|Conductor crítico
Ghillie Suit|Маскхалат|بدلة التمويه|Traje de camuflaje
Speed Loader Belt|Пояс скорозарядника|حزام الملقم السريع|Cinturón de carga rápida
Battering Ram|Таран|كبش الاقتحام|Ariete
Black Hole Seed|Семя чёрной дыры|بذرة الثقب الأسود|Semilla de agujero negro
Orbital Beacon|Орбитальный маяк|منارة مدارية|Baliza orbital
Tractor Rounds|Притягивающие пули|رصاص الجذب|Balas tractoras
Trip Wire|Растяжка с сюрпризом|سلك التعثر|Cable trampa
Kinetic Barrier|Кинетический барьер|حاجز حركي|Barrera cinética
Slippery|Скользкий|زَلِق|Resbaladizo
Pogo Pounce|Прыжок-атака|انقضاض القفز|Salto al ataque
Frost Halo|Морозный нимб|هالة الصقيع|Halo helado
Lucky Lightning|Счастливая молния|برق الحظ|Rayo afortunado
Second Chance|Второй шанс|فرصة ثانية|Segunda oportunidad
Minefield|Минное поле|حقل ألغام|Campo de minas
Aegis Field|Поле Эгиды|حقل الإيجيس|Campo égida
Phantom Step|Призрачный шаг|خطوة الطيف|Paso fantasma
Hall of Mirrors|Зеркальный зал|قاعة المرايا|Sala de espejos
Rolling Thunder|Раскаты грома|رعد متدحرج|Trueno rodante
Adrenal Gland|Прилив сил|دفقة قوة|Subidón de fuerza
Crater Makers|Делатели кратеров|صانعات الفوهات|Hacecráteres
Sonic Boom|Звуковой удар|دوي صوتي|Estampido sónico
Permafrost Aura|Аура мерзлоты|هالة الجليد الدائم|Aura de permafrost
Inferno Sprint|Огненный спринт|عدو اللهب|Carrera infernal
Cannon Fifth|Пятый — пушечный|الخامسة مدفعية|Quinto cañonazo
Reaper Rounds|Пули жнеца|رصاص الحاصد|Balas segadoras
Sky Judge|Небесный судья|قاضي السماء|Juez celeste
Invisibility Cloak|Плащ-невидимка|عباءة الإخفاء|Capa de invisibilidad
Human Cannonball|Человек-ядро|قذيفة بشرية|Hombre bala
Singularity Seed|Семя сингулярности|بذرة التفرد|Semilla de singularidad
Laser Satellite|Лазерный спутник|قمر الليزر|Satélite láser
Grappling Gun|Крюк-кошка|مسدس الخطاف|Pistola gancho
Cat Lives|Кошачьи жизни|أرواح القطة|Vidas de gato
Blast Shield|Взрывозащита|درع الانفجار|Escudo antiexplosión
Claymore Belt|Пояс с минами|حزام الألغام|Cinturón de minas
Force Field|Силовое поле|حقل القوة|Campo de fuerza
Matrix Dodge|Уклонение в замедлении|مراوغة بالحركة البطيئة|Esquiva a cámara lenta
Unstoppable Force|Неудержимая сила|قوة لا تُصد|Fuerza imparable
Titan Stomp|Топот титана|دعسة التيتان|Pisotón de titán
Absolute Zero Aura|Аура абсолютного нуля|هالة الصفر المطلق|Aura de cero absoluto
Phoenix Trail|След феникса|أثر العنقاء|Estela de fénix
Railgun Fifth|Пятый — рельсовый|الخامسة كهرومغناطيسية|Quinto disparo de riel
Final Sentence|Приговор|حكم نهائي|Sentencia final
Zeus Crits|Криты Зевса|ضربات زيوس الحرجة|Críticos de Zeus
Predator Camo|Маскировка хищника|تمويه المفترس|Camuflaje depredador
Gravity Grave|Гравитационная ловушка|فخ الجاذبية|Trampa gravitatoria
Ion Cannon|Ионная пушка|مدفع أيوني|Cañón de iones
Nine Lives|Девять жизней|تسع أرواح|Nueve vidas
Bomb Squad|Сапёры|فرقة المتفجرات|Brigada antibombas
Invincible Aegis|Непобедимая Эгида|إيجيس لا يُقهر|Égida invencible
Untouchable|Неприкасаемый|لا يُمس|Intocable
Juggernaut Momentum|Разгон джаггернаута|زخم العملاق|Impulso imparable
Earthquake Boots|Ботинки-землетрясение|حذاء الزلزال|Botas terremoto
Heaven Hammer|Небесный молот|مطرقة السماء|Martillo celestial
Death Star|Грозная звезда|النجم المدمر|Estrella destructora
Grim Harvest|Мрачная жатва|الحصاد القاتم|Cosecha sombría
Phoenix Heart|Сердце феникса|قلب العنقاء|Corazón de fénix
Deathless|Не знающий поражений|بلا هزيمة|Imperecedero
Armageddon Protocol|Протокол «Армагеддон»|بروتوكول هرمجدون|Protocolo Armagedón
Storm Emperor|Император бури|إمبراطور العاصفة|Emperador de la tormenta
Invisible Reaper|Невидимый жнец|الحاصد الخفي|Segador invisible
Wildfire God|Повелитель пожара|سيد الحريق|Señor del incendio
Twin Fang|Парные клыки|الناب المزدوج|Colmillos gemelos
Blood Reaver|Кровавый похититель|سارق الدم|Saqueador de sangre
Gale Saber|Сабля урагана|سيف الريح|Sable de vendaval
Titan Greatsword|Двуручный меч титана|سيف التيتان العظيم|Mandoble de titán
Moon Glaive|Лунная глефа|رمح القمر الدوار|Guja lunar
Sunforged Blade|Клинок, выкованный солнцем|نصل صاغته الشمس|Hoja forjada al sol
Shadow Kunai|Теневой кунай|كوناي الظل|Kunai sombrío
Crystal Edge|Кристальное лезвие|حافة الكريستال|Filo de cristal
Thunder Hammer|Громовой молот|مطرقة العاصفة|Martillo de tormenta
Flash Step|Шаг-вспышка|خطوة البرق|Paso relámpago
Honing Stone|Доводочный камень|حجر صقل|Piedra de asentar
Wrapped Hilt|Обмотанная рукоять|مقبض ملفوف|Empuñadura vendada
Light Soles|Лёгкие подошвы|نعال خفيفة|Suelas ligeras
Edge Polish|Полировка лезвия|تلميع الحافة|Pulido de filo
Quick Sheath|Быстрые ножны|غمد سريع|Vaina rápida
Longer Edge|Длинное лезвие|حافة أطول|Filo más largo
Wave Polish|Полировка волн|تلميع الموجات|Pulido de ondas
Wider Arc|Широкая дуга|قوس أوسع|Arco más amplio
Swift Waves|Быстрые волны|موجات سريعة|Ondas veloces
Leather Guard|Кожаная гарда|واقٍ جلدي|Guarda de cuero
Bloodletter|Красный клинок|النصل الأحمر|Hoja roja
Heavy Pommel|Тяжёлое навершие|رمانة ثقيلة|Pomo pesado
Practice Swings|Пробные взмахи|ضربات تدريب|Golpes de práctica
Oiled Blade|Смазанный клинок|نصل مزيت|Hoja engrasada
Calm Wrists|Спокойные запястья|معصمان هادئان|Muñecas tranquilas
Padded Gloves|Мягкие перчатки|قفازات مبطنة|Guantes acolchados
Paper Cut|Порез бумагой|جرح ورقة|Corte de papel
Sharp Breeze|Острый ветерок|نسمة حادة|Brisa afilada
Knife Club Card|Карта ножевого клуба|بطاقة نادي السكاكين|Carné del club de cuchillos
Hot Edge|Горячая кромка|حافة ساخنة|Filo caliente
Saw-Tooth Edge|Пилообразная кромка|حافة منشارية|Filo de sierra
Razor Rhythm|Острый ритм|إيقاع حاد|Ritmo afilado
Ninja Sandals|Сандалии ниндзя|صندل النينجا|Sandalias ninja
Assassin's Eye|Глаз ниндзя|عين المتسلل|Ojo sigiloso
Ripple Slash|Рябь от взмаха|ضربة التموج|Tajo ondulante
Wide Crescent|Широкий полумесяц|هلال عريض|Media luna amplia
Iron Stance|Железная стойка|وقفة حديدية|Postura de hierro
Vampire Edge|Лезвие вампира|حافة مصاص الدماء|Filo vampírico
Lunge|Выпад|طعنة أمامية|Estocada
Draw Cut|Удар на выхвате|ضربة السحب|Corte al desenvainar
Ghost Steps|Призрачные шаги|خطوات الشبح|Pasos fantasma
Frosted Edge|Заиндевевшее лезвие|حافة متجمدة|Filo escarchado
Hot Blade|Раскалённый клинок|نصل ساخن|Hoja ardiente
Gust Wave|Волна порыва|موجة العصفة|Onda de ráfaga
Counter Stance|Стойка контратаки|وقفة الهجوم المضاد|Postura de contraataque
Executioner's Notch|Зарубка мастера|ثلمة المحترف|Muesca del verdugo
Hunter's Knife|Охотничий нож|سكين الصياد|Cuchillo de cazador
Sparkling Edge|Искрящееся лезвие|حافة متلألئة|Filo chispeante
Featherblade|Клинок-перо|نصل الريشة|Hoja pluma
Tight Grip|Крепкий хват|قبضة محكمة|Agarre firme
Moon Slice|Лунный ломтик|شريحة القمر|Rodaja de luna
Piercing Waves|Пронзающие волны|موجات خارقة|Ondas perforantes
Double Crescent|Двойной полумесяц|هلال مزدوج|Doble media luna
Crimson Oath|Багровая клятва|القسم القرمزي|Juramento carmesí
Duelist|Дуэлянт|المبارز|Duelista
Mountain Cleaver|Рассекатель гор|قاطع الجبال|Partemontañas
Iron Wall Stance|Стойка железной стены|وقفة الجدار الحديدي|Postura de muro de hierro
Shadow Runner|Бегущий в тени|عدّاء الظل|Corredor sombrío
Crit Edge|Критическое лезвие|حافة حرجة|Filo crítico
Spear Reach|Длина копья|مدى الرمح|Alcance de lanza
Air Slicer|Рассекатель воздуха|قاطع الهواء|Cortaaires
Giant Waves|Гигантские волны|موجات عملاقة|Ondas gigantes
Ice Cutter|Ледорез|قاطع الجليد|Cortahielos
Inferno Edge|Пылающее лезвие|حافة اللهب|Filo infernal
Battle Trance|Боевой транс|نشوة المعركة|Trance de batalla
Hidden Blade|Скрытый клинок|النصل الخفي|Hoja oculta
Bonebreaker|Сокрушитель|المحطّم|Quebrantador
Sword Dancer|Танцующий с мечом|راقص السيف|Danzarín de espada
Twin Moon|Луна-близнец|القمر التوأم|Luna gemela
Vital Strike|Точный удар|ضربة حيوية|Golpe vital
Razor Wind|Режущий ветер|ريح حادة|Viento cortante
Wave Storm|Шторм волн|عاصفة الموجات|Tormenta de ondas
Scarlet Moon|Алая луна|القمر القرمزي|Luna escarlata
Blademaster|Мастер клинка|سيد النصل|Maestro de la hoja
Unbreakable Stance|Нерушимая стойка|وقفة لا تنكسر|Postura inquebrantable
Phantom Speed|Скорость фантома|سرعة الشبح|Velocidad fantasma
Deadly Precision|Убийственная точность|دقة قاتلة|Precisión letal
Tidal Crescent|Приливный полумесяц|هلال المد|Media luna de marea
Bullet Wave|Волна-пуля|موجة الرصاصة|Onda bala
Endless Reach|Бесконечная дальность|مدى بلا نهاية|Alcance infinito
Storm of Steel|Стальная буря|عاصفة الفولاذ|Tormenta de acero
Heart Seeker|Искатель сердец|باحث القلوب|Buscacorazones
Juggernaut Edge|Лезвие джаггернаута|حافة العملاق|Filo imparable
Crescent Barrage|Град полумесяцев|وابل الأهلّة|Lluvia de medias lunas
Iron Saint|Железный святой|الحكيم الحديدي|Santo de hierro
Quicksilver|Ртуть|زئبق|Azogue
Sword God's Wave|Волна мастера меча|موجة سيد السيف|Onda del maestro de espada
Undying Blade|Неумирающий клинок|نصل لا يفنى|Hoja imperecedera
Wind Walker|Идущий с ветром|السائر مع الريح|Caminante del viento
Thousand Edges|Тысяча лезвий|ألف حافة|Mil filos
Final Verdict|Окончательный вердикт|الحكم الأخير|Veredicto final
Colossal Waves|Колоссальные волны|موجات هائلة|Ondas colosales
Lightspeed Waves|Волны со скоростью света|موجات بسرعة الضوء|Ondas a la velocidad de la luz
Demon Edge|Лезвие демона|حافة العفريت|Filo demoníaco
Fortress Stance|Стойка крепости|وقفة الحصن|Postura de fortaleza
Blade Ascension|Вознесение клинка|ارتقاء النصل|Ascensión de la hoja
Ocean Splitter|Рассекатель океана|شاقّ المحيط|Parteocéanos
Immortal Swordsman|Бессмертный мечник|السيّاف الخالد|Espadachín inmortal
God Speed|Предельная скорость|السرعة القصوى|Velocidad suprema
Final Edge|Последнее лезвие|الحافة الأخيرة|Filo final
Sawed-Off|Обрез|خرطوش مقصوص|Recortada
Over-Under|Вертикалка|ماسورتان فوق بعض|Superpuesta
Street Sweeper|Подметальщик улиц|كانس الشوارع|Barrecalles
Slug Cannon|Пулевой дробовик|مدفع الطلقة الواحدة|Cañón de posta
Frostbiter|Морозильник|عاضّ الصقيع|Mordisco helado
Dragon's Roar|Рёв дракона|زئير التنين|Rugido del dragón
Pinball Blaster|Пинбол-бластер|بلاستر البينبول|Bláster pinball
Stormbreaker|Громобой|كاسر العواصف|Rompetormentas
Flak Cannon|Зенитка|مدفع الشظايا|Cañón antiaéreo
Void Mauler|Молот пустоты|مطرقة الفراغ|Mazo del vacío
Judgement Day|День решения|يوم الحسم|Día decisivo
Longwatch|Дальний дозор|الحارس البعيد|Vigía lejano
Rapid Marksman|Скорострельная винтовка|القناص السريع|Tirador rápido
Silent Crossbow|Бесшумный арбалет|القوس الصامت|Ballesta silenciosa
Cryo Lance|Криокопьё|رمح التجميد|Lanza criogénica
Phoenix Rifle|Винтовка феникса|بندقية العنقاء|Rifle fénix
Trickshot Rifle|Трюковая винтовка|بندقية الخدع|Rifle de trucos
Tesla Longbow|Лук Теслы|قوس تسلا الطويل|Arco largo Tesla
Fifty Caliber|Пятидесятый калибр|عيار خمسين|Calibre cincuenta
Seeker Rifle|Винтовка-искатель|بندقية التعقب|Rifle buscador
Wraith Rifle|Винтовка призрака|بندقية الشبح|Rifle espectral
Siegebreaker|Прорыв осады|كاسر الحصار|Rompeasedios
Railspike|Рельсовый гвоздь|مسمار السكة|Clavo de riel
Starpiercer|Пронзающая звёзды|خارقة النجوم|Perforaestrellas
Birdshot|Мелкая дробь|خردق ناعم|Perdigones finos
Red Shells|Красные гильзы|خراطيش حمراء|Cartuchos rojos
Shell Loop|Петля для патронов|حلقة الخراطيش|Portacartuchos
Greased Pump|Смазанная помпа|مضخة مزيتة|Corredera aceitada
Quick Thumb|Шустрый палец|إبهام سريع|Pulgar rápido
Wide Mouth|Широкое дуло|فوهة واسعة|Boca ancha
Modified Choke|Изменённый чок|خانق معدّل|Estrangulador modificado
Longer Barrels|Удлинённые стволы|مواسير أطول|Cañones más largos
Door Knocker|Дверной молоток|مطرقة الباب|Aldaba
Walnut Stock|Ореховый приклад|أخمص جوز|Culata de nogal
Rock Salt|Каменная соль|ملح صخري|Sal gorda
Hot Shells|Горячие гильзы|خراطيش ساخنة|Cartuchos calientes
Porch Defender|Защитник крыльца|حامي الشرفة|Defensor del porche
Farmhand|Помощник фермера|عامل المزرعة|Peón de granja
Extra Pellet|Лишняя дробинка|خردقة إضافية|Perdigón extra
Duck Season|Утиный сезон|موسم البط|Temporada de patos
Shell Bandolier|Патронташ|حزام الخراطيش|Canana
Snap Barrel|Откидной ствол|ماسورة قابلة للطي|Cañón basculante
Close Talker|Говорит вплотную|المتحدث عن قرب|Habla muy cerca
Tin Can Practice|Стрельба по банкам|تدريب على العلب|Tiro a las latas
Barn Door|Ворота сарая|باب الحظيرة|Puerta de granero
Steel Shot|Стальная дробь|خردق فولاذي|Perdigón de acero
Rubber Shot|Резиновая дробь|خردق مطاطي|Perdigón de goma
Shoulder Rest|Упор для плеча|مسند الكتف|Apoyo de hombro
Magnetic Pellets|Магнитная дробь|خردق مغناطيسي|Perdigones magnéticos
Mosquito Shot|Дробь-комар|خردق البعوض|Perdigón mosquito
Quick Grab|Быстрый захват|إمساك سريع|Agarre veloz
Buck Fever|Азарт охотника|حمى الصيد|Fiebre de caza
Double Aught|Два нуля|صفران|Doble cero
Triple Aught|Три нуля|ثلاثة أصفار|Triple cero
Hallway Sweeper|Чистильщик коридоров|كانس الممرات|Barrepasillos
Shell Juggler|Жонглёр патронами|بهلوان الخراطيش|Malabarista de cartuchos
Tube Extension|Удлинитель трубки|امتداد الأنبوب|Extensión de tubo
Full Choke|Полный чок|خانق كامل|Estrangulador completo
Flight Control Wads|Пыжи-стабилизаторы|حشوات التوجيه|Tacos estabilizadores
Kick Like a Mule|Лягается как мул|يرفس كالبغل|Cocea como mula
Breaching Shells|Штурмовые патроны|خراطيش الاقتحام|Cartuchos de asalto
Hot Pursuit|Погоня по пятам|مطاردة ساخنة|Persecución
Bouncer Jacket|Куртка вышибалы|سترة الحارس|Chaqueta de portero
Blood Shells|Красная дробь|خردق أحمر|Perdigones rojos
Point Blank|В упор|عن قرب تام|A quemarropa
Slam Fire|Стрельба с помпы|إطلاق بالمضخة|Fuego a corredera
Incendiary Shells|Зажигательная дробь|خراطيش حارقة|Cartuchos incendiarios
Chilled Buckshot|Охлаждённая картечь|خردق مبرّد|Postas heladas
Trick Pellets|Дробь с фокусом|خردق الخدعة|Perdigones con truco
Quarter Shells|Патроны из мелочи|خراطيش النقود|Cartuchos de monedas
Wallop|Крепкий удар|لكمة قوية|Mamporro
Shell Game|Игра в напёрстки|لعبة الأكواب|Juego de los vasos
Angry Goose|Злой гусь|إوزة غاضبة|Ganso furioso
Garage Gunsmith|Гаражный мастер|حداد المرآب|Armero de garaje
Boom Box|Бумбокс|صندوق الدوي|Radiocasete
Tag Team|Команда из двоих|فريق ثنائي|Relevos
Clay Pigeon|Глиняная тарелочка|طبق الرماية|Plato de tiro
Splatter Pattern|Узор брызг|نمط الرذاذ|Patrón de salpicadura
Last Shell|Последняя гильза|الخرطوشة الأخيرة|Último cartucho
First Shell|Первая гильза|الخرطوشة الأولى|Primer cartucho
Crowd Control|Контроль толпы|السيطرة على الحشد|Control de masas
Homemade Shells|Самодельные патроны|خراطيش منزلية|Cartuchos caseros
Room Service|Обслуживание номеров|خدمة الغرف|Servicio de habitaciones
Wrecking Shells|Крушащая дробь|خراطيش التحطيم|Cartuchos demoledores
Riot Shells|Патроны спецназа|خراطيش مكافحة الشغب|Cartuchos antidisturbios
Speed Pump|Скоростная помпа|مضخة سريعة|Corredera veloz
Magnum Shells|Патроны магнум|خراطيش ماغنوم|Cartuchos magnum
Sixteen Pellets|Шестнадцать дробин|ست عشرة خردقة|Dieciséis perdigones
Tight Pattern|Кучный выстрел|نمط متقارب|Patrón cerrado
Tactical Tube|Тактическая трубка|أنبوب تكتيكي|Tubo táctico
Shell Catcher|Ловец гильз|لاقط الخراطيش|Atrapacartuchos
Vampire Shells|Вампирская дробь|خراطيش مصاص الدماء|Cartuchos vampiro
Volcanic Buckshot|Вулканическая картечь|خردق بركاني|Postas volcánicas
Cryo Buckshot|Криокартечь|خردق التجميد|Postas criogénicas
Shock Shells|Электродробь|خراطيش الصدمة|Cartuchos eléctricos
Grenade Shells|Гранатные патроны|خراطيش القنابل|Cartuchos granada
Rubber Riot|Резиновый бунт|شغب مطاطي|Motín de goma
Breach and Clear|Штурм и зачистка|اقتحام وتطهير|Asalto y despeje
Trench Runner|Бегун по траншеям|عدّاء الخنادق|Corretrincheras
Nose to Nose|Нос к носу|وجهًا لوجه قريب|Nariz con nariz
Bulletproof Barkeep|Непробиваемый бармен|نادل مضاد للرصاص|Tabernero antibalas
Double Pump|Двойная помпа|مضخة مزدوجة|Doble corredera
Combo Breacher|Мастер штурма|مقتحم السلاسل|Asaltante de combos
Quick Change|Быстрая смена|تبديل سريع|Cambio rápido
Kneecapper|Подножка|معرقل الركب|Zancadilla
Pepper Grinder|Мельница для перца|طاحونة فلفل|Molinillo de pimienta
Homing Pellets|Самонаводящаяся дробь|خردق متتبع|Perdigones teledirigidos
Finish Line|Финишная черта|خط النهاية|Línea de meta
Iron Curtain|Железный занавес|ستار حديدي|Telón de acero
Critical Buck|Критическая картечь|خردق حرج|Posta crítica
Overloaded Shells|Перегруженные патроны|خراطيش محشوة زيادة|Cartuchos sobrecargados
Lead Wall|Стена свинца|جدار الرصاص|Pared de plomo
Shell Shocker|Потрясатель|صادم الخراطيش|Impactante
Meat Tenderizer|Кухонный молоток|مطرقة اللحم|Ablandador de carne
Hurricane Shells|Ураганная дробь|خراطيش الإعصار|Cartuchos huracán
Machine Shotgun|Автоматический дробовик|خرطوش آلي|Escopeta automática
Bottomless Tube|Бездонная трубка|أنبوب بلا قاع|Tubo sin fondo
Lava Shells|Лавовая дробь|خراطيش الحمم|Cartuchos de lava
Avalanche Shells|Лавинная дробь|خراطيش الانهيار|Cartuchos avalancha
Thunder Shells|Громовая дробь|خراطيش الرعد|Cartuchos trueno
Mortar Shells|Миномётные патроны|خراطيش الهاون|Cartuchos mortero
Phantom Shells|Призрачная дробь|خراطيش الطيف|Cartuchos fantasma
Red Flood|Красный поток|السيل الأحمر|Marea roja
Walking Bunker|Ходячий бункер|مخبأ متحرك|Búnker andante
Face to Face|Лицом к лицу|وجهًا لوجه|Cara a cara
Instant Reload Glove|Перчатка мгновенной перезарядки|قفاز التلقيم الفوري|Guante de recarga instantánea
Sniper Shotgun|Снайперский дробовик|خرطوش القناص|Escopeta de francotirador
Echoing Boom|Гулкое эхо|دوي متردد|Eco atronador
Rampage Shells|Патроны ярости|خراطيش الهياج|Cartuchos de furia
Two for One|Два по цене одного|اثنان بسعر واحد|Dos por uno
Pellet Storm|Буря дроби|عاصفة الخردق|Tormenta de perdigones
Sledgehammer Shells|Кувалда в гильзе|خراطيش المطرقة الثقيلة|Cartuchos mazo
Splitshot|Раздельный выстрел|طلقة منقسمة|Tiro dividido
Demolisher|Разрушитель|الهادم|Demoledor
Buckshot Blizzard|Метель из картечи|عاصفة ثلج الخردق|Ventisca de postas
Hell's Doorbell|Звонок в пекло|جرس الجحيم|Timbre del averno
Full Auto Buckshot|Картечь очередями|خردق آلي بالكامل|Postas automáticas
Zero Distance|Нулевая дистанция|مسافة صفر|Distancia cero
Immortal Bouncer|Бессмертный вышибала|الحارس الخالد|Portero inmortal
Thunderclap Shells|Гремящая дробь|خراطيش قصف الرعد|Cartuchos retumbantes
Shell Factory|Фабрика патронов|مصنع الخراطيش|Fábrica de cartuchos
Titan Slugs|Пули титана|طلقات التيتان|Postas de titán
Wall of Lead|Свинцовая стена|حائط من رصاص|Muro de plomo
End of Discussion|Разговор окончен|انتهى النقاش|Fin de la discusión
Shotgun Singularity|Сингулярность дробовика|تفرد الخرطوش|Singularidad de escopeta
Ragnarok Shells|Патроны Рагнарёка|خراطيش راغناروك|Cartuchos Ragnarok
Lord of the Pump|Властелин помпы|سيد المضخة|Señor de la corredera
Hunting Season|Охотничий сезон|موسم الصيد|Temporada de caza
Wind Reader|Читающий ветер|قارئ الريح|Lector del viento
Hip Shooter|Стрелок от бедра|الرامي من الخصر|Tiro desde la cadera
Steady Breath|Ровное дыхание|نفس منتظم|Aliento firme
Bolt Oil|Масло для затвора|زيت المزلاج|Aceite de cerrojo
Stripper Clip|Быстрая обойма|مشط تعبئة سريع|Peine de carga
Two More Rounds|Ещё два патрона|طلقتان إضافيتان|Dos balas más
Clean Lens|Чистая линза|عدسة نظيفة|Lente limpia
Forehead Magnet|Магнит для лба|مغناطيس الجبين|Imán de frentes
Sling Strap|Ружейный ремень|حزام الحمل|Portafusil
Deer Stand|Охотничья вышка|برج الصيد|Puesto de caza
Boat Tail Rounds|Обтекаемые пули|رصاص انسيابي|Balas aerodinámicas
Field Dressing|Полевая повязка|ضمادة ميدانية|Vendaje de campaña
Whisper Quiet|Тише шёпота|أهدأ من الهمس|Como un susurro
Fence Post|Столб забора|عمود السياج|Poste de valla
Cold Fingers|Холодные пальцы|أصابع باردة|Dedos fríos
Tracer Load|Трассеры|رصاص خطّاط|Balas trazadoras
Long Arms|Длинные ручки|ذراعان طويلتان|Brazos largos
Skewer|Шампур|سيخ|Brocheta
Bird Watcher|Наблюдатель за птицами|مراقب الطيور|Observador de aves
Camp Stool|Походный стульчик|كرسي قابل للطي|Taburete de camping
Match Grade|Матчевое качество|جودة المسابقات|Calidad de competición
Side Holster|Боковая кобура|قراب جانبي|Funda lateral
Rubber Butt Pad|Резиновый затыльник|وسادة الأخمص المطاطية|Cantonera de goma
Soft Steps|Мягкие шаги|خطوات ناعمة|Pasos suaves
Copper Solids|Цельномедные пули|طلقات نحاس صلب|Balas de cobre macizo
Lucky Bullet|Счастливая пуля|رصاصة الحظ|Bala de la suerte
Marksman's Coin|Монета стрелка|عملة الرامي|Moneda del tirador
Overwatch|Дозор|مراقبة من الأعلى|Vigilancia
Hollow Point Match|Матчевые полые пули|رؤوس مجوفة للمسابقات|Punta hueca de competición
Quick Scope|Быстрый прицел|تصويب خاطف|Mira rápida
No Scope|Без прицела|بلا منظار|Sin mira
Speed Bolt|Скоростной затвор|مزلاج سريع|Cerrojo veloz
Box Magazine|Коробчатый магазин|مخزن صندوقي|Cargador de caja
One in the Chamber|Один в патроннике|طلقة في الحجرة|Una en la recámara
Held Breath|Задержка дыхания|حبس الأنفاس|Aliento contenido
Brainstorm|Мозговой штурм|عصف ذهني|Lluvia de ideas
Long Distance Call|Междугородний звонок|مكالمة بعيدة|Llamada a larga distancia
Kebab|Кебаб|كباب|Kebab
Kebab Deluxe|Кебаб делюкс|كباب فاخر|Kebab deluxe
Freeze Frame|Стоп-кадр|لقطة مجمدة|Imagen congelada
Hot Barrel Match|Горячий ствол|ماسورة ملتهبة|Cañón al rojo
Runaway Sniper|Снайпер в бегах|القناص الهارب|Francotirador fugitivo
Glint|Блик|بريق|Destello
Medic Marksman|Стрелок-медик|الرامي المسعف|Tirador médico
Dead Calm|Полный штиль|هدوء تام|Calma total
Curved Shot|Кривой выстрел|طلقة منحنية|Tiro curvo
Bank Robber|Грабитель банков|سارق البنك|Atracador
Fast Hands Sniper|Снайпер с ловкими руками|قناص سريع اليدين|Francotirador de manos rápidas
Hypervelocity|Гиперскорость|سرعة فائقة|Hipervelocidad
Fragile Target|Хрупкая мишень|هدف هش|Blanco frágil
Sidearm Drill|Упражнение с пистолетом|تدريب السلاح الجانبي|Ejercicio de pistola
Popping Balloons|Лопаем шарики|فرقعة البالونات|Reventar globos
Rooftop Ghost|Призрак крыш|شبح الأسطح|Fantasma de la azotea
Paper Target|Бумажная мишень|هدف ورقي|Diana de papel
Nerves of Steel|Стальные нервы|أعصاب من فولاذ|Nervios de acero
High Ground|Высота|أرض مرتفعة|Terreno alto
Thumper|Бухалка|الدقّاق|Retumbador
Cherry Picker|Сборщик вишен|قاطف الكرز|Recogecerezas
Split Decision|Раздельное решение|قرار منقسم|Decisión dividida
Copper Rain|Медный дождь|مطر النحاس|Lluvia de cobre
Third Eye|Третий глаз|العين الثالثة|Tercer ojo
Rapid Bolt|Быстрый затвор|مزلاج خاطف|Cerrojo rápido
Perfect Patience|Идеальное терпение|صبر مثالي|Paciencia perfecta
From Another Postcode|Из другого района|من حي آخر|Desde otro barrio
Shish Kebab King|Король шашлыка|ملك الشيش كباب|Rey del pincho
Extended Overwatch|Долгий дозор|مراقبة ممتدة|Vigilancia prolongada
Glass Eye|Стеклянный глаз|عين زجاجية|Ojo de cristal
Explosive Tips|Разрывные наконечники|رؤوس متفجرة|Puntas explosivas
Icebreaker|Ледокол|كاسحة الجليد|Rompehielos
Burning Question|Горячий вопрос|سؤال ملتهب|Pregunta candente
Arc Rounds|Дуговые пули|رصاص القوس الكهربائي|Balas de arco
Ambusher|Мастер засад|ناصب الكمائن|Emboscador
Sprinting Sniper|Бегущий снайпер|القناص العدّاء|Francotirador velocista
Double Zero|Двойной ноль|الصفر المزدوج|Cero doble
Soul Scope|Прицел души|منظار الروح|Mira del alma
Cascade Shot|Каскадный выстрел|طلقة متتالية|Tiro en cascada
Bounty Hunter|Охотник за наградой|صائد المكافآت|Cazarrecompensas
Hit List|Список целей|قائمة الأهداف|Lista de objetivos
Whirlwind Reload|Вихревая перезарядка|تلقيم الزوبعة|Recarga torbellino
Anti-Air Rifle|Зенитная винтовка|بندقية مضادة للجو|Rifle antiaéreo
Heavy Caliber|Крупный калибр|عيار ثقيل|Calibre pesado
Quickdraw Scope|Прицел для быстрого выхвата|منظار السحب السريع|Mira de desenfunde
Guided Reticle|Ведущая сетка|شبكة توجيه|Retícula guiada
Two Birds|Два зайца|عصفوران|Dos pájaros
Mirror Shot|Зеркальный выстрел|طلقة المرآة|Tiro espejo
Spotter Drone|Дрон-наводчик|طائرة استطلاع|Dron observador
Longer Longwatch|Ещё более дальний дозор|حارس أبعد مدى|Vigía aún más lejano
Executioner's Scope|Прицел чемпиона|منظار البطل|Mira del verdugo
Mind Reader|Читающий мысли|قارئ الأفكار|Lector de mentes
Sniper Swarm|Рой снайпера|سرب القناص|Enjambre francotirador
Full Moon Shot|Выстрел полной луны|طلقة البدر|Tiro de luna llena
Horizon Hunter|Охотник за горизонтом|صياد الأفق|Cazador del horizonte
Gatling Sniper|Снайперский гатлинг|قناص غاتلينغ|Francotirador Gatling
Everything Skewer|Шампур на всё|سيخ لكل شيء|Brocheta total
Ice Tomb|Ледяная ловушка|فخ جليدي|Prisión de hielo
Dragon Eye|Глаз дракона|عين التنين|Ojo de dragón
Lightning Scope|Прицел-молния|منظار البرق|Mira relámpago
Blackout Round|Пуля затмения|طلقة العتمة|Bala apagón
Rocket Scope|Ракетный прицел|منظار صاروخي|Mira cohete
Wallbanger|Сквозь стенку|ثاقب الجدران|Atraviesamuros
Phantom Marksman|Стрелок-фантом|الرامي الطيف|Tirador fantasma
Blood Contract|Красный контракт|العقد الأحمر|Contrato rojo
Loaded Dice Scope|Прицел с кубиками|منظار النرد|Mira de dados trucados
Trophy Wall|Стена трофеев|جدار الجوائز|Pared de trofeos
Echo Shot|Выстрел-эхо|طلقة الصدى|Tiro eco
Gravity Rifle|Гравитационная винтовка|بندقية الجاذبية|Rifle gravitatorio
Trigger Discipline|Дисциплина курка|انضباط الزناد|Disciplina de gatillo
Swift Falcon|Быстрый сокол|الصقر السريع|Halcón veloz
Moonshot|Выстрел до луны|طلقة إلى القمر|Tiro a la luna
Skull Collector|Коллекционер шлемов|جامع الخوذ|Coleccionista de cascos
Belt-Fed Sniper|Снайпер с лентой|قناص بحزام ذخيرة|Francotirador de cinta
Winter's Verdict|Приговор зимы|حكم الشتاء|Veredicto del invierno
Sunfire Scope|Прицел солнечного огня|منظار نار الشمس|Mira de fuego solar
Thunderbolt Rifle|Винтовка-молния|بندقية الصاعقة|Rifle rayo
Reaper's Appointment|Встреча со жнецом|موعد مع الحاصد|Cita con el segador
Trinity Shot|Тройной залп|الطلقة الثلاثية|Tiro trinidad
Center of the Universe|Центр вселенной|مركز الكون|Centro del universo
Bullet With Your Name|Именная пуля|رصاصة باسمك|Bala con tu nombre
Orbital Sniper|Орбитальный снайпер|قناص مداري|Francotirador orbital
Continental Drift|Дрейф материков|انجراف القارات|Deriva continental
Eye of Eternity|Око вечности|عين الأبدية|Ojo de la eternidad
The Last Word|Последняя реплика|آخر كلمة|La última palabra
Combo Meter|Счётчик комбо|عداد الكومبو|Contador de combo
Jab Jab Hook|Джеб-джеб-хук|لكمتان وخطّاف|Jab, jab, gancho
Drum Solo|Соло на барабанах|عزف طبول منفرد|Solo de batería
Rubber Physics|Резиновая физика|فيزياء مطاطية|Física de goma
Billiard Chalk|Мел для кия|طباشير البلياردو|Tiza de billar
Tile Sliders|Скользящая плитка|بلاط منزلق|Baldosas deslizantes
Toothpick|Зубочистка|عود أسنان|Palillo
Needle Rounds|Пули-иглы|رصاص الإبر|Balas aguja
Knitting Needles|Вязальные спицы|إبر الحياكة|Agujas de tejer
Marshmallow Roast|Жареный зефир|شواء المارشميلو|Nubes a la hoguera
Bug Zapper|Ловушка для мошек|صاعق الحشرات|Matamoscas eléctrico
Lighter Fluid|Жидкость для розжига|سائل إشعال|Líquido encendedor
Snow Day|Снежный день|يوم ثلجي|Día de nieve
Ice Skates|Коньки|أحذية التزلج|Patines de hielo
Brain Freeze Bite|Холодный укус|قضمة مثلجة|Mordisco congelacerebros
Friendly Handshake|Дружеское рукопожатие|مصافحة ودية|Apretón de manos amistoso
Arm's Length|На расстоянии руки|على بعد ذراع|A un brazo de distancia
Loud Hello|Громкий привет|تحية صاخبة|Hola a gritos
Good Morning|Доброе утро|صباح الخير|Buenos días
Rude Awakening|Резкий подъём|إيقاظ مفاجئ|Despertar brusco
Running Low|На исходе|على وشك النفاد|Casi sin nada
Empty Pockets|Пустые карманы|جيوب فارغة|Bolsillos vacíos
Bottom of the Barrel|Самое донышко|قاع البرميل|Fondo del barril
Costume Change|Смена костюма|تبديل الزي|Cambio de vestuario
Weapon Rack|Стойка для оружия|رف الأسلحة|Armero
Heavy Boots|Тяжёлые ботинки|حذاء ثقيل|Botas pesadas
Suction Cups|Присоски|كؤوس شفط|Ventosas
Magnet Soles|Магнитные подошвы|نعال مغناطيسية|Suelas magnéticas
Sandbags|Мешки с песком|أكياس رمل|Sacos de arena
Meditation App|Приложение для медитации|تطبيق التأمل|Aplicación de meditación
Green Tea|Зелёный чай|شاي أخضر|Té verde
Power Nap|Короткий сон|قيلولة سريعة|Siestecita
Happy Landing|Мягкой посадки|هبوط سعيد|Feliz aterrizaje
Air Guitar|Воображаемая гитара|غيتار هوائي|Guitarra de aire
Jump Rope Champ|Чемпион по скакалке|بطل نط الحبل|Campeón de comba
Penny Saved|Сбережённая копейка|قرش مُدّخر|Centavo ahorrado
Boomerang Ammo Bag|Сумка-бумеранг|حقيبة ذخيرة عائدة|Bolsa bumerán
Recycling Bin|Корзина для вторсырья|سلة التدوير|Cubo de reciclaje
Stutter Step|Шаг с запинкой|خطوة متقطعة|Paso entrecortado
Hiccups|Икота|حازوقة|Hipo
Copy Paste|Копировать-вставить|نسخ ولصق|Copiar y pegar
Little Victory|Маленькая победа|نصر صغير|Pequeña victoria
Zoomies|Носиться кругами|نوبة ركض|Carreritas locas
Fist Pump|Кулак вверх|قبضة النصر|Puño arriba
Hype Playlist|Бодрый плейлист|قائمة حماسية|Lista motivadora
Trophy Shield|Щит-трофей|درع الكأس|Escudo trofeo
Pat on the Back|Похлопать по плечу|تربيتة على الظهر|Palmada en la espalda
Paper Tiger|Бумажный тигр|نمر من ورق|Tigre de papel
Termite Rounds|Пули-термиты|رصاص النمل الأبيض|Balas termita
Corn Flakes|Кукурузные хлопья|رقائق الذرة|Copos de maíz
Banana|Банан|موزة|Plátano
Blueberry Muffin|Черничный маффин|مافن التوت|Magdalena de arándanos
Pancake Stack|Стопка блинчиков|كومة بان كيك|Torre de tortitas
Bubble Tea|Бабл-ти|شاي الفقاعات|Té de burbujas
Oven Mitts|Прихватки|قفازات الفرن|Manoplas de horno
Cardboard Cutout|Картонная фигура|مجسم كرتوني|Figura de cartón
Slippery Fish|Скользкая рыба|سمكة زلقة|Pez escurridizo
Tin Bucket|Жестяное ведро|دلو صفيح|Cubo de hojalata
Toy Shield|Игрушечный щит|درع لعبة|Escudo de juguete
Soap Bubble|Мыльный пузырь|فقاعة صابون|Pompa de jabón
Pinecone|Шишка|كوز صنوبر|Piña de pino
Sea Urchin|Морской ёж|قنفذ البحر|Erizo de mar
Hand Mirror|Ручное зеркальце|مرآة يد|Espejo de mano
Velcro Shoes|Ботинки на липучках|حذاء لاصق|Zapatos de velcro
Roller Skates|Роликовые коньки|زلاجات بعجلات|Patines de ruedas
Shoe Polish|Крем для обуви|ملمع أحذية|Betún
Paper Route|Разносчик газет|توزيع الصحف|Reparto de periódicos
Morning Stretch|Утренняя зарядка|تمدد الصباح|Estirón mañanero
Balloon Shoes|Ботинки-шарики|حذاء البالون|Zapatos globo
Tail Wind|Попутный ветер|ريح مؤاتية|Viento de cola
Easy Breathing|Лёгкое дыхание|تنفس سهل|Respirar tranquilo
Side Quest|Побочное задание|مهمة جانبية|Misión secundaria
Snack Rounds|Пули-снеки|رصاص الوجبات|Balas bocadillo
Lunch Money|Деньги на обед|مصروف الغداء|Dinero del almuerzo
Garden Hose|Садовый шланг|خرطوم الحديقة|Manguera de jardín
Coin Pouch|Мешочек монет|كيس نقود|Monedero
Zip Tie|Стяжка|رباط بلاستيكي|Brida
Tape Roll|Моток скотча|لفة شريط لاصق|Rollo de cinta
Fresh Batteries|Свежие батарейки|بطاريات جديدة|Pilas nuevas
Wind-Up Toy|Заводная игрушка|لعبة زنبركية|Juguete de cuerda
Metronome|Метроном|بندول الإيقاع|Metrónomo
Paperweight|Пресс-папье|ثقّالة ورق|Pisapapeles
Ball Bearings|Подшипники|كريات محامل|Rodamientos
Pocket Change|Карманная мелочь|نقود الجيب|Suelto del bolsillo
Shiny Pebble|Блестящий камешек|حصاة لامعة|Guijarro brillante
Snapping Twigs|Хруст веточек|أغصان متكسرة|Ramitas crujientes
Straw Blower|Трубочка-плевалка|نافخ القش|Cerbatana de pajita
Slip Stream|Воздушный поток|تيار الانسياب|Rebufo
Telescope Toy|Игрушечный телескоп|تلسكوب لعبة|Telescopio de juguete
Paper Towel Tube|Трубка от полотенец|أنبوب ورق المطبخ|Rollo de papel de cocina
Reading Glasses|Очки для чтения|نظارة قراءة|Gafas de lectura
Snow Cone Maker|Машинка для мороженого|آلة الثلج المبشور|Máquina de raspados
Tennis Balls|Теннисные мячи|كرات تنس|Pelotas de tenis
Ping Pong|Пинг-понг|بينغ بونغ|Ping-pong
Hot Glue|Горячий клей|غراء ساخن|Silicona caliente
Toaster Pop|Прыжок из тостера|قفزة المحمصة|Salto de tostadora
Sunscreen|Солнцезащитный крем|واقي شمس|Protector solar
Match Head|Спичечная головка|رأس الثقاب|Cabeza de cerilla
Fridge Magnet|Магнит на холодильник|مغناطيس الثلاجة|Imán de nevera
Compass Needle|Стрелка компаса|إبرة البوصلة|Aguja de brújula
Dog Whistle|Собачий свисток|صافرة الكلاب|Silbato para perros
Door Bell|Дверной звонок|جرس الباب|Timbre
Wishbone|Косточка желаний|عظمة الأمنيات|Hueso de los deseos
Lucky Ticket|Счастливый билет|تذكرة الحظ|Boleto de la suerte
Penny Whistle|Свистулька|صفارة صغيرة|Flautín
Birthday Candle|Праздничная свечка|شمعة عيد الميلاد|Vela de cumpleaños
Bullseye Sticker|Наклейка-мишень|ملصق الهدف|Pegatina de diana
Dart Board|Доска для дартса|لوحة السهام|Diana de dardos
Cannon Confetti|Конфетти из пушки|قصاصات المدفع|Confeti a cañonazos
Crayon Box|Коробка мелков|علبة ألوان شمعية|Caja de ceras
Finger Guns|Пистолетик из пальцев|مسدس الأصابع|Pistolas con los dedos
Bubble Wand|Палочка для пузырей|عصا الفقاعات|Varita de burbujas
Kazoo|Казу|كازو|Kazoo
Leaf Pile|Куча листьев|كومة أوراق|Montón de hojas
Cold Pizza|Холодная пицца|بيتزا باردة|Pizza fría
Sock Puppet|Кукла из носка|دمية الجورب|Títere de calcetín
Bed Sheet Ghost|Привидение из простыни|شبح الملاءة|Fantasma de sábana
Couch Cushion|Диванная подушка|وسادة الأريكة|Cojín de sofá
Garlic Bread|Чесночный хлеб|خبز بالثوم|Pan de ajo
Mosquito Net|Москитная сетка|ناموسية|Mosquitera
Slide Whistle|Свисток-слайд|صفارة منزلقة|Flauta de émbolo
Ant Farm|Муравьиная ферма|مزرعة نمل|Hormiguero
Snooze Button|Ещё пять минут|زر الغفوة|Cinco minutos más
Park Bench|Скамейка в парке|مقعد الحديقة|Banco del parque
Ice Breaker Joke|Шутка для знакомства|نكتة لكسر الجمود|Chiste para romper el hielo
Track Baton|Эстафетная палочка|عصا التتابع|Testigo de relevos
Bad Mood|Плохое настроение|مزاج سيئ|Mal humor
Stubborn Goat|Упрямый козёл|ماعز عنيد|Cabra terca
Paint Can|Банка краски|علبة طلاء|Bote de pintura
Letter Opener|Нож для писем|فتاحة رسائل|Abrecartas
Pizza Cutter|Нож для пиццы|قطاعة بيتزا|Cortapizzas
Garden Shears|Садовые ножницы|مقص الحديقة|Tijeras de podar
Can Opener|Консервный нож|فتاحة علب|Abrelatas
Box Cutter|Канцелярский нож|قاطع كرتون|Cúter
Fish Knife|Рыбный нож|سكين سمك|Cuchillo de pescado
Hockey Stick|Клюшка|عصا هوكي|Palo de hockey
Jogger's Blade|Клинок бегуна|نصل العدّاء|Hoja del corredor
Steak Knife|Нож для стейка|سكين ستيك|Cuchillo de carne
Bread Knife|Хлебный нож|سكين خبز|Cuchillo de pan
Rolling Pin|Скалка|شوبك|Rodillo de cocina
Pot Lid|Крышка от кастрюли|غطاء القدر|Tapa de olla
Tuning Fork|Камертон|شوكة رنانة|Diapasón
Pocket Comb|Карманная расчёска|مشط جيب|Peine de bolsillo
Icicle Pick|Сосулька|معول الجليد|Carámbano
Hot Spatula|Горячая лопатка|ملعقة قلي ساخنة|Espátula caliente
Swiss Army Tool|Складной мультитул|أداة متعددة الاستخدام|Multiherramienta suiza
Prom Night|Выпускной вечер|حفلة التخرج|Noche de graduación
Streak Keeper|Хранитель серии|حافظ السلسلة|Guardarrachas
Speed Bag|Скоростная груша|كيس السرعة|Pera de boxeo
Piano Hands|Руки пианиста|يدا عازف البيانو|Manos de pianista
Rhythm Game|Ритм-игра|لعبة إيقاع|Juego de ritmo
Rally Points|Очки за розыгрыш|نقاط التبادل|Puntos de peloteo
Geometry Homework|Домашка по геометрии|واجب الهندسة|Deberes de geometría
Pinball Tilt|Наклон пинбола|إمالة البينبول|Falta de pinball
Squash Court|Корт для сквоша|ملعب اسكواش|Pista de squash
Skipping Stone|Блинчики по воде|حجر متقافز|Piedra saltarina
Skewer Set|Набор шампуров|طقم أسياخ|Juego de brochetas
Sewing Machine|Швейная машинка|ماكينة خياطة|Máquina de coser
Hole Puncher|Дырокол|خرّامة ورق|Perforadora
Domino Effect|Эффект домино|تأثير الدومينو|Efecto dominó
Barbecue|Барбекю|حفلة شواء|Barbacoa
Gasoline Puddle|Горючая лужа|بركة وقود|Charco de gasolina
Slow Cooker|Мультиварка|قدر الطبخ البطيء|Olla lenta
Heat Wave|Волна жары|موجة حر|Ola de calor
Ice Rink|Каток|حلبة تزلج|Pista de hielo
Shatter|Вдребезги|تهشيم|Añicos
Cold Snap|Резкое похолодание|موجة برد|Ola de frío
Penguin March|Марш пингвинов|مسيرة البطاريق|Marcha de pingüinos
Close Encounter|Близкая встреча|لقاء قريب|Encuentro cercano
Phone Booth Fight|Бой в телефонной будке|عراك في كشك الهاتف|Pelea en una cabina
Elevator Manners|Манеры в лифте|آداب المصعد|Modales de ascensor
Hot Breath|Горячее дыхание|أنفاس ساخنة|Aliento caliente
Pen Pal|Друг по переписке|صديق المراسلة|Amigo por carta
Long Division|Деление в столбик|قسمة مطولة|División larga
Bird's Eye|Вид с высоты птиц|نظرة الطائر|Vista de pájaro
Postage Stamp|Почтовая марка|طابع بريدي|Sello de correos
Surprise Party|Вечеринка-сюрприз|حفلة مفاجئة|Fiesta sorpresa
Alarm Clock|Будильник|منبه|Despertador
Big Entrance|Эффектный выход|دخول مهيب|Gran entrada
Appetizer|Закуска|مقبلات|Aperitivo
Last Dollar|Последний доллар|آخر دولار|Último dólar
Countdown Clock|Часы обратного отсчёта|ساعة العد التنازلي|Reloj de cuenta atrás
Desperate Measures|Крайние меры|تدابير يائسة|Medidas desesperadas
Cliffhanger|На самом интересном|نهاية مشوقة|Final en suspenso
Swiss Watch|Швейцарские часы|ساعة سويسرية|Reloj suizo
Quick Study|Быстро учится|سريع التعلم|Aprende rápido
Jack of All Trades|Мастер на все руки|صاحب الحرف كلها|Aprendiz de todo
Baton Pass|Передача эстафеты|تسليم العصا|Pase de testigo
Rooted|Вросший в землю|متجذر|Con raíces
Sumo Stance|Стойка сумо|وقفة السومو|Postura de sumo
Lighthouse|Маяк|منارة|Faro
Anchored|На якоре|ثابت بالمرساة|Anclado
Quiet Place|Тихое место|مكان هادئ|Lugar tranquilo
Spa Day|День в спа|يوم السبا|Día de spa
Deep Sleep|Глубокий сон|نوم عميق|Sueño profundo
Cloud Nine|Седьмое небо|السماء السابعة|Séptimo cielo
Sky Writer|Надписи в небе|كاتب السماء|Escritura en el cielo
Bungee Cord|Тарзанка|حبل البنجي|Cuerda elástica
Thrift Shop|Комиссионка|متجر المستعمل|Tienda de segunda mano
Change Jar|Банка с мелочью|مرطبان الفكة|Bote de monedas
Spare Me|Пощади|اعفُ عني|Perdóname
Boomerang Budget|Бюджет-бумеранг|ميزانية عائدة|Presupuesto bumerán
Stereo Sound|Стереозвук|صوت ستيريو|Sonido estéreo
Deja Vu|Дежавю|ديجا فو|Déjà vu
Parrot|Попугай|ببغاء|Loro
Kick Drum|Большой барабан|طبل كبير|Bombo
Victory Lap|Круг почёта|لفة النصر|Vuelta de honor
Track Medal|Медаль бегуна|ميدالية المضمار|Medalla de atletismo
Bloodrush|Прилив крови|فورة الدم|Subidón rojo
Encore Performance|Выступление на бис|عرض إضافي|Bis final
Spoils of War|Трофеи|غنائم|Botín
Fan Mail|Письма от фанатов|رسائل المعجبين|Cartas de fans
Acid Drops|Кислые леденцы|حلوى حامضة|Caramelos ácidos
Woodpecker|Дятел|نقار الخشب|Pájaro carpintero
Tax Collector|Сборщик налогов|جابي الضرائب|Recaudador
Sunday Roast|Воскресное жаркое|شواء العطلة|Asado del domingo
Garlic Knots|Чесночные узелки|عُقد الثوم|Nudos de ajo
Stew Pot|Котелок рагу|قدر اليخنة|Olla de estofado
Beef Jerky|Вяленая говядина|لحم مقدد|Cecina
Energy Bar|Энергетический батончик|لوح طاقة|Barrita energética
Honey Jar|Банка мёда|مرطبان عسل|Tarro de miel
Fruit Salad|Фруктовый салат|سلطة فواكه|Macedonia
Chain Mail Socks|Кольчужные носки|جوارب زردية|Calcetines de malla
Wok Shield|Щит-вок|درع المقلاة|Escudo wok
Hoplite Drill|Строй гоплитов|تدريب الهوبليت|Instrucción hoplita
Bubble Bath|Ванна с пеной|حمام فقاعات|Baño de burbujas
Snow Fort|Снежная крепость|حصن الثلج|Fuerte de nieve
Side Shuffle|Боковой шаг|مناورة جانبية|Pasito lateral
Matador Cape|Плащ матадора|عباءة الماتادور|Capa de matador
Banana Peel|Банановая кожура|قشرة موز|Piel de plátano
Barbed Wire|Колючая проволока|سلك شائك|Alambre de espino
Rose Bush|Розовый куст|شجيرة ورد|Rosal
Angry Mirror|Злое зеркало|مرآة غاضبة|Espejo enfadado
Rollerblades|Роликовая гонка|زلاجات سريعة|Patines en línea
Windbreaker|Ветровка|سترة واقية من الريح|Cortavientos
Hop Scotch|Классики|لعبة الحجلة|Rayuela
Pole Vault|Прыжок с шестом|قفز بالزانة|Salto con pértiga
Moon Landing|Высадка на луну|هبوط على القمر|Alunizaje
Soap Box Racer|Самодельный болид|سيارة الصناديق|Coche de cajones
Bike Pump|Велосипедный насос|منفاخ دراجة|Bomba de bici
Marching Band|Марширующий оркестр|فرقة استعراضية|Banda de música
Drive-Thru|Заказ из машины|طلب من السيارة|Autoservicio
Bench Warmer|Запасной игрок|لاعب الاحتياط|Calientabanquillos
Garden Gnome|Садовый гном|قزم الحديقة|Gnomo de jardín
Cornered Badger|Загнанный барсук|غرير محاصر|Tejón acorralado
Bee Keeper|Пчеловод|مربي النحل|Apicultor
Lost and Found|Бюро находок|المفقودات|Objetos perdidos
Homing Pigeon|Почтовый голубь|حمام زاجل|Paloma mensajera
Gift Wrap|Подарочная упаковка|تغليف هدايا|Papel de regalo
Soda Shake|Взболтанная газировка|رجّ الصودا|Refresco agitado
Baking Soda|Пищевая сода|صودا الخبز|Bicarbonato
Whoopee Cushion|Подушка-пукалка|وسادة المقالب|Cojín pedorreta
Sparkler|Бенгальский огонь|شمعة متلألئة|Bengala
Christmas Lights|Гирлянда|أضواء الزينة|Luces de Navidad
Loose Wiring|Оголённые провода|أسلاك مفكوكة|Cables sueltos
Doorknob Shock|Удар от дверной ручки|صدمة مقبض الباب|Calambre del pomo
Balloon Static|Статика шарика|كهرباء البالون|Globo estático
Twin Straws|Две соломинки|قشتان توأمان|Dos pajitas
Three for Two|Три по цене двух|ثلاثة بسعر اثنين|Tres por dos
Handful|Горсть|حفنة|Un puñado
Paper Shredder|Шредер|آلة تمزيق الورق|Trituradora de papel
Peanut Brittle|Арахисовый грильяж|حلوى الفول السوداني|Crocante de cacahuete
Seed Pod|Семенная коробочка|قرن بذور|Vaina de semillas
Corn Popper|Аппарат для попкорна|آلة الفشار|Palomitera
Peppermill|Перцемолка|مطحنة فلفل صغيرة|Pimentero
Sewing Kit|Швейный набор|عدة خياطة|Costurero
Electric Toothbrush|Электрощётка|فرشاة أسنان كهربائية|Cepillo eléctrico
Turbo Fan|Турбовентилятор|مروحة توربينية|Ventilador turbo
Leaf Spring|Рессора|نابض ورقي|Ballesta de coche
Bowling Shoes|Обувь для боулинга|حذاء بولينغ|Zapatos de bolos
Frying Pan|Сковородка|مقلاة|Sartén
Paint Roller|Малярный валик|رولة دهان|Rodillo de pintura
Cinder Block|Шлакоблок|طوبة إسمنتية|Bloque de hormigón
Anvil Rounds|Пули-наковальни|رصاص السندان|Balas yunque
Wrench|Гаечный ключ|مفتاح ربط|Llave inglesa
Power Drill|Дрель|مثقاب كهربائي|Taladro
Sharpening Wheel|Точильный круг|عجلة شحذ|Rueda de afilar
Garage Sale|Гаражная распродажа|بيع المرآب|Venta de garaje
Slip and Slide|Водная горка|منزلق مائي|Tobogán de agua
Kite Tail|Хвост воздушного змея|ذيل الطائرة الورقية|Cola de cometa de papel
Magnifying Glass|Лупа|عدسة مكبرة|Lupa
Loaded Coin|Монетка с секретом|عملة محظوظة|Moneda trucada
Four Aces|Четыре туза|أربع آسات|Póker de ases
Magic Eight Ball|Волшебный шар ответов|كرة الثمانية السحرية|Bola ocho mágica
Diamond Dust|Алмазная пыль|غبار الألماس|Polvo de diamante
Papercut Special|Фирменный порез|جرح الورق الخاص|Corte de papel especial
Apple on a Head|Яблоко на голове|تفاحة على الرأس|Manzana en la cabeza
Barber Shop|Парикмахерская|صالون حلاقة|Barbería
Hat Trick|Хет-трик|ثلاثية|Triplete
Tiptoe|На цыпочках|على أطراف الأصابع|De puntillas
Tick Season|Сезон клещей|موسم القراد|Temporada de garrapatas
Tip Jar|Банка для чаевых|مرطبان البقشيش|Bote de propinas
Bandolier Snacks|Снеки в патронташе|وجبات الحزام|Canana de meriendas
Clown Pockets|Карманы клоуна|جيوب المهرج|Bolsillos de payaso
Zipper Pouch|Сумочка на молнии|جراب بسحّاب|Bolsita con cremallera
Magician's Sleeve|Рукав фокусника|كم الساحر|Manga de mago
Second Magazine|Второй магазин|مخزن ثانٍ|Segundo cargador
Popcorn Reload|Попкорн-перезарядка|تلقيم الفشار|Recarga palomitera
Short Break|Перерывчик|استراحة قصيرة|Descansito
Leftover Mines|Завалявшиеся мины|ألغام متبقية|Minas sobrantes
Tin Mines|Жестяные мины|ألغام صفيح|Minas de hojalata
Firefly|Светлячок|يراعة|Luciérnaga
Pet Rock|Ручной камень|حجر أليف|Piedra mascota
Ladybug|Божья коровка|دعسوقة|Mariquita
Trampoline Park|Батутный парк|مدينة الترامبولين|Parque de trampolines
Double Bounce|Двойной подскок|ارتداد مضاعف|Doble rebote
Curb Stomp|Топот по бордюру|دعسة الرصيف|Pisotón de bordillo
Grape Crusher|Давитель винограда|داعس العنب|Pisauvas
Snowplow|Снегоуборщик|كاسحة ثلوج|Quitanieves
Paper Rocket|Бумажная ракета|صاروخ ورقي|Cohete de papel
Wing Suit|Костюм-крыло|بدلة الأجنحة|Traje aéreo
Umbrella Drop|Спуск на зонтике|هبوط بالمظلة|Descenso en paraguas
Hard Landing|Жёсткая посадка|هبوط قاسٍ|Aterrizaje forzoso
Cannonball Splash|Всплеск бомбочкой|رشّة القذيفة|Chapuzón bomba
Desk Toss|Бросок парты|رمي المكتب|Lanzamiento de pupitre
Hot Coals|Горячие угли|جمر ساخن|Brasas
Snail Trail|След улитки|أثر الحلزون|Rastro de caracol
Cold Feet|Холодные ноги|قدمان باردتان|Pies fríos
Fifth Element|Пятый элемент|العنصر الخامس|Quinto elemento
Five Alarm|Пятый уровень тревоги|إنذار خماسي|Alarma máxima
Snowman Army|Армия снеговиков|جيش رجال الثلج|Ejército de muñecos de nieve
Coffee Rush|Кофейная спешка|زحمة القهوة|Prisa cafetera
Recycle Kill|Переработка победы|إعادة تدوير الإقصاء|Victoria reciclada
Kill Reload Lite|Перезарядка победы лайт|تلقيم الإقصاء المخفف|Recarga triunfal ligera
Tiny Cape|Крошечный плащ|عباءة صغيرة|Capita
Big Coat|Большое пальто|معطف كبير|Abrigo grande
Drawing Compass|Циркуль|فرجار|Compás
Fillet Knife|Филейный нож|سكين تشفية|Cuchillo de filetear
Barber Razor|Бритва цирюльника|موسى الحلاق|Navaja de barbero
Sushi Chef|Шеф суши|طاهي السوشي|Chef de sushi
Hatchet|Топорик|بلطة صغيرة|Hachuela
Paper Crane|Бумажный журавлик|طائر ورقي|Grulla de papel
Boat Oar|Весло|مجداف|Remo
Scalpel|Скальпель|مشرط|Bisturí
Ice Skate Blade|Лезвие конька|نصل الزلاجة|Cuchilla de patín
Torch Blade|Клинок-факел|نصل المشعل|Hoja antorcha
Bodyguard|Телохранитель|حارس شخصي|Guardaespaldas
Courier|Курьер|ساعي البريد|Mensajero
Quick Fold|Быстрое складывание|طي سريع|Plegado rápido
Sickle|Серп|منجل|Hoz
Harvest Moon|Луна урожая|قمر الحصاد|Luna de cosecha
Whistle Cut|Свистящий взмах|ضربة صافرة|Corte silbante
Bone Saw|Пила|منشار يدوي|Serrucho
Meat Hook|Крюк|خطاف الجزار|Gancho de carnicero
Kitchen Nightmare|Кухонный кошмар|كابوس المطبخ|Pesadilla en la cocina
Spin Class|Занятие по вращению|حصة الدوران|Clase de giros
Triple Threat Kit|Набор тройной угрозы|عدة التهديد الثلاثي|Kit de triple amenaza
Beat Streak|Серия ударов|سلسلة الإيقاع|Racha rítmica
Tap Tap Boom|Тук-тук-бум|نقر نقر بوم|Tap, tap, bum
Rising Tempo|Растущий темп|إيقاع متصاعد|Ritmo creciente
Tunnel Vision|Туннельное зрение|رؤية نفقية|Visión de túnel
Snooker Champion|Чемпион по снукеру|بطل السنوكر|Campeón de snooker
Angle Grinder|Болгарка|جلاخة زاوية|Amoladora
Echo Chamber|Эхо-камера|غرفة الصدى|Cámara de eco
Rubber Bandit|Резиновый бандит|اللص المطاطي|Bandido de goma
Conga Line|Танцевальный паровозик|رقصة الطابور|Conga
Laser Printer|Лазерный принтер|طابعة ليزر|Impresora láser
Javelin|Метательное копьё|رمح رياضي|Jabalina
Volcano Vent|Жерло вулкана|فوهة البركان|Chimenea volcánica
Pyromaniac|Любитель огня|عاشق النار|Amante del fuego
Dragon Sneeze|Чих дракона|عطسة التنين|Estornudo de dragón
Wildfire Season|Сезон пожаров|موسم الحرائق|Temporada de incendios
Ice Sculptor|Ледяной скульптор|نحّات الجليد|Escultor de hielo
Frost Giant Toe|Палец ледяного великана|إصبع عملاق الصقيع|Dedo de gigante helado
Winter Olympics|Зимняя олимпиада|الألعاب الشتوية|Juegos de invierno
Snow Leopard|Снежный барс|نمر الثلوج|Leopardo de las nieves
Bear Hug|Медвежьи объятия|عناق الدب|Abrazo de oso
Knuckle Sandwich|Бутерброд с кулаком|شطيرة القبضة|Bocadillo de nudillos
Headbutt|Удар головой|نطحة|Cabezazo
Satellite Dish|Спутниковая тарелка|طبق الأقمار|Antena parabólica
Longitude|Долгота|خط الطول|Longitud
Message in a Bottle|Письмо в бутылке|رسالة في زجاجة|Mensaje en una botella
Ambush Predator|Хищник из засады|مفترس الكمين|Depredador al acecho
First Strike|Первый удар|الضربة الأولى|Primer golpe
Handshake Grenade|Взрывное рукопожатие|مصافحة متفجرة|Apretón explosivo
Down to the Wire|На последней секунде|حتى اللحظة الأخيرة|Hasta el último segundo
Final Act|Последний акт|الفصل الأخير|Acto final
Panic Button|Тревожная кнопка|زر الذعر|Botón del pánico
Weapon Master|Мастер оружия|خبير السلاح|Maestro armero
Arsenal Dance|Танец арсенала|رقصة الترسانة|Danza del arsenal
Trick Holster|Кобура с фокусом|قراب الخدعة|Funda con truco
Mountain Roots|Корни горы|جذور الجبل|Raíces de montaña
Immovable Object|Недвижимый объект|جسم لا يتحرك|Objeto inamovible
Stone Garden|Сад камней|حديقة الحجارة|Jardín de piedras
Monk Mode|Режим монаха|وضع الراهب|Modo monje
Inner Peace|Внутренний покой|سلام داخلي|Paz interior
Hidden Spring|Скрытый родник|نبع خفي|Manantial oculto
Dogfight|Воздушный бой|معركة جوية|Combate aéreo
Aerial Ballet|Воздушный балет|باليه الهواء|Ballet aéreo
Sky Barrage|Небесный обстрел|وابل السماء|Andanada celeste
Coupon Book|Книжка купонов|دفتر قسائم|Talonario de cupones
Investment Banker|Инвестор|مستثمر|Inversor
Loop Pedal|Педаль повтора|دواسة التكرار|Pedal de bucle
Xerox|Копир|آلة نسخ|Fotocopiadora
Doppelganger|Двойник|الشبيه|Doble idéntico
Double Feature|Двойной сеанс|عرض مزدوج|Sesión doble
Afterparty|Афтепати|ما بعد الحفلة|Fiesta final
Predator Sprint|Рывок хищника|عدو المفترس|Carrera depredadora
Winning Spree|Победная серия|سلسلة انتصارات|Racha triunfal
Chain Reaction|Цепная реакция|تفاعل متسلسل|Reacción en cadena
War Drums|Боевые барабаны|طبول المعركة|Tambores de batalla
War Bonds|Боевые облигации|سندات المعركة|Bonos de batalla
Bounty Vest|Жилет охотника|سترة صائد المكافآت|Chaleco de recompensas
Giant's Bane|Гроза великанов|قاهر العمالقة|Azote de gigantes
Corrosion|Ржавчина|تآكل|Corrosión
Piranha Rounds|Пули-пираньи|رصاص البيرانا|Balas piraña
Prime Rib|Рёбрышки|ضلع مشوي|Costillar
Mammoth Steak|Стейк из мамонта|ستيك الماموث|Filete de mamut
Royal Jelly|Маточное молочко|غذاء ملكات النحل|Jalea real
Field Hospital|Полевой госпиталь|مستشفى ميداني|Hospital de campaña
Backup Heart|Запасное сердце|قلب احتياطي|Corazón de reserva
Tank Treads|Танковые гусеницы|جنازير دبابة|Orugas de tanque
Dragon Scales|Чешуя дракона|حراشف التنين|Escamas de dragón
Knight's Oath|Клятва рыцаря|قسم الفارس|Juramento de caballero
Static Shield|Статический щит|درع الشحنة|Escudo estático
Mirror Bubble|Зеркальный пузырь|فقاعة المرآة|Burbuja espejo
Shadow Boxing|Бой с тенью|ملاكمة الظل|Boxeo de sombra
Wobbly Master|Неуклюжий мастер|المعلم المترنح|Maestro tambaleante
Porcupine Parade|Парад дикобразов|موكب النيص|Desfile de puercoespines
Iron Maiden|Железный доспех|الدرع الحديدي الشائك|Doncella de hierro
Karma|Карма|كارما|Karma
Hermes Sandals|Сандалии Гермеса|صندل هيرميس|Sandalias de Hermes
Cheetah Print|Узор гепарда|نقشة الفهد|Estampado de guepardo
Bullet Dodger|Уворот от пуль|متفادي الرصاص|Esquivabalas
Pogo Champion|Чемпион прыгалки|بطل القفز|Campeón de saltos
Moon Resident|Житель луны|ساكن القمر|Vecino de la luna
Sprint Tackle|Захват на бегу|عرقلة سريعة|Placaje a la carrera
Running Gun Show|Шоу на бегу|عرض الرماية الراكضة|Tiroteo andante
Statue Garden|Сад статуй|حديقة التماثيل|Jardín de estatuas
Zen Archer|Дзен-лучник|رامي الزن|Arquero zen
Blood Fury|Красная ярость|الغضب الأحمر|Ira roja
Bee Tornado|Пчелиный торнадо|إعصار النحل|Tornado de abejas
Radar Lock|Захват радаром|قفل الرادار|Fijado por radar
Fireflies|Светлячки|يراعات|Luciérnagas
Dynamite Lunch|Взрывной обед|غداء الديناميت|Almuerzo dinamita
Bubblegum Bombs|Жвачные бомбы|قنابل العلكة|Bombas de chicle
Bath Bomb|Бомбочка для ванны|كرة فوارة للحمام|Bomba de baño
Sparky Bombs|Искристые бомбы|قنابل شرارية|Bombas chispeantes
Ball Lightning|Шаровая молния|كرة البرق|Rayo globular
Power Outage|Отключение света|انقطاع الكهرباء|Apagón
Electric Eel|Электрический угорь|أنقليس كهربائي|Anguila eléctrica
Lightning Bug|Жук-молния|حشرة البرق|Bicho relámpago
Trident|Трезубец|رمح ثلاثي|Tridente
Bouquet|Букет|باقة زهور|Ramo de flores
Two-Faced|Двуликий|ذو الوجهين|Dos caras
Octopus Arms|Руки осьминога|أذرع الأخطبوط|Brazos de pulpo
Fractal Seeds|Фрактальные семена|بذور كسيرية|Semillas fractales
Matryoshka|Матрёшка|ماتريوشكا|Matrioska
Pomegranate|Гранат|رمانة|Granada jugosa
Woodchipper|Щепорез|فرّامة أخشاب|Astilladora
Jet Engine|Реактивный двигатель|محرك نفاث|Motor a reacción
Knitting Circle|Кружок вязания|نادي الحياكة|Club de punto
Hydraulic Press|Гидравлический пресс|مكبس هيدروليكي|Prensa hidráulica
Tungsten Cube|Вольфрамовый куб|مكعب تنغستن|Cubo de tungsteno
Obsidian Core|Обсидиановое ядро|نواة سبج|Núcleo de obsidiana
Gemstone Rounds|Пули-самоцветы|رصاص الأحجار الكريمة|Balas gema
Bank Vault|Банковский сейф|خزنة البنك|Cámara acorazada
Ammo Fairy|Патронная фея|جنية الذخيرة|Hada de la munición
Speed Rack|Скоростная стойка|رف سريع|Estante veloz
Sleight of Hand|Ловкость рук|خفة يد|Juego de manos
Fireworks Reload|Перезарядка с салютом|تلقيم الألعاب النارية|Recarga pirotécnica
Reload Minefield|Мины при перезарядке|حقل ألغام التلقيم|Recarga minada
Mine Craftsman|Мастер мин|صانع الألغام|Artesano de minas
Lucky Streak|Полоса везения|سلسلة حظ|Racha de suerte
Lucky Night|Ночь удачи|ليلة الحظ|Noche de suerte
Rabbit's Revenge|Месть кролика|انتقام الأرنب|Venganza del conejo
Surgeon|Хирург|جرّاح|Cirujano
Heartbreaker|Сердцеед|كاسر القلوب|Rompecorazones
Shattered Diamond|Расколотый алмаз|ألماسة مهشمة|Diamante roto
Dentist Appointment|Приём у зубного|موعد طبيب الأسنان|Cita con el dentista
Crown Remover|Сниматель корон|مزيل التيجان|Quitacoronas
Mirage|Мираж|سراب|Espejismo
Smoke and Mirrors|Дым и зеркала|دخان ومرايا|Humo y espejos
Transfusion|Переливание|نقل الدم|Transfusión
Leech Farm|Ферма пиявок|مزرعة العلق|Granja de sanguijuelas
Vending Machine|Торговый автомат|آلة بيع|Máquina expendedora
Comet Dash|Рывок кометы|اندفاعة المذنب|Embestida cometa
Bull Rush|Натиск быка|هجمة الثور|Embestida de toro
Crater Kick|Удар-кратер|ركلة الفوهة|Patada cráter
Shockwave Hop|Прыжок с ударной волной|نطة الموجة الصادمة|Salto de choque
Bubble Pop Hop|Прыжок по пузырям|نطة الفقاعات|Salto de burbuja
Moon and Star|Луна и звезда|قمر ونجمة|Luna y estrella
Hula Hoop|Хулахуп|طوق الهولا|Aro de hula
Magma Trail|След магмы|أثر الصهارة|Rastro de magma
Permafrost Boots|Ботинки вечной мерзлоты|حذاء الجليد الدائم|Botas de permafrost
Walk-In Freezer|Морозильная камера|غرفة تجميد|Cámara frigorífica
Drumroll|Барабанная дробь|قرع الطبول|Redoble
Fifth Avenue|Пятая авеню|الجادة الخامسة|Quinta Avenida
Snowball Fight|Игра в снежки|معركة كرات الثلج|Guerra de bolas de nieve
Undefeated|Непобеждённый|غير مهزوم|Invicto
Too Much Coffee|Слишком много кофе|قهوة أكثر من اللازم|Demasiado café
Zoom Call|Созвон|مكالمة سريعة|Videollamada
Mercy Touch|Сжалиться|لمسة رحمة|Toque de piedad
Bouncer's List|Список вышибалы|قائمة الحارس|Lista del portero
Magic Reload|Волшебная перезарядка|تلقيم سحري|Recarga mágica
Storm Finger|Палец бури|إصبع العاصفة|Dedo tormenta
Weather Report|Прогноз погоды|نشرة الطقس|Parte meteorológico
Eject Button|Кнопка катапульты|زر القذف|Botón de eyección
Yard Sale|Дворовая распродажа|بيع الفناء|Mercadillo
Boomerang Throw|Бросок бумеранга|رمية البوميرانغ|Lanzamiento bumerán
Tiny Titan|Маленький титан|تيتان صغير|Titán diminuto
Big Friendly Giant|Добрый великан|العملاق اللطيف|Gran gigante bonachón
Will-O-Wisp|Блуждающий огонёк|ضوء المستنقع|Fuego fatuo
Loose Gravity|Слабая гравитация|جاذبية رخوة|Gravedad floja
Growth Mindset|Настрой на рост|عقلية النمو|Mentalidad de crecimiento
Snowballing|Снежный ком|تدحرج متزايد|En bola de nieve
Wind Tunnel|Аэродинамическая труба|نفق هوائي|Túnel de viento
Butcher's Apprentice|Ученик мясника|تلميذ الجزار|Aprendiz de carnicero
Cold Steel|Холодная сталь|فولاذ بارد|Acero frío
Flaming Skewer|Пылающий шампур|سيخ ملتهب|Brocheta en llamas
Assassin's Handbook|Учебник ниндзя|دليل المتسلل|Manual sigiloso
Quick Fingers|Шустрые пальцы|أصابع خاطفة|Dedos rápidos
Bamboo Pole|Бамбуковый шест|عصا خيزران|Caña de bambú
Dancing Blades|Танцующие клинки|نصال راقصة|Hojas danzantes
Backflip Slash|Удар с сальто|ضربة الشقلبة|Tajo con voltereta
Thief's Blade|Клинок вора|نصل اللص|Hoja del ladrón
Barbarian|Варвар|البربري|Bárbaro
Shield Bearer|Щитоносец|حامل الدرع|Portaescudos
Vampire's Letter|Письмо вампира|رسالة مصاص الدماء|Carta del vampiro
Quadruple Crescent|Четыре полумесяца|هلال رباعي|Cuádruple media luna
Boomer Wave|Гулкая волна|موجة مدوّية|Onda retumbante
Cartwheel|Колесо|شقلبة جانبية|Voltereta lateral
Gravity Slash|Гравитационный удар|ضربة الجاذبية|Tajo gravitatorio
Holster Trick|Фокус с кобурой|خدعة القراب|Truco de funda
Triathlon|Триатлон|ترياتلون|Triatlón
Infinite Combo|Бесконечное комбо|كومبو لا نهائي|Combo infinito
Fighting Game Boss|Босс из файтинга|زعيم لعبة القتال|Jefe de juego de lucha
Crescendo|Крещендо|تصاعد موسيقي|Crescendo
Pool Shark|Мастер бильярда|محترف البلياردو|Tiburón del billar
Impossible Angle|Невозможный угол|زاوية مستحيلة|Ángulo imposible
Geometry Lord|Властелин геометрии|سيد الهندسة|Señor de la geometría
Long Skewer|Длинный шампур|سيخ طويل|Brocheta larga
Drill Sergeant|Строгий сержант|رقيب التدريب|Sargento instructor
Forest Fire|Лесной пожар|حريق الغابة|Incendio forestal
Hell's Kitchen|Адская кухня|مطبخ الجحيم|Cocina infernal
Ash Wednesday|День пепла|يوم الرماد|Día de ceniza
Glacial Epoch|Ледниковая эпоха|حقبة جليدية|Época glacial
Shatterpoint|Точка раскола|نقطة التهشم|Punto de ruptura
Yeti|Йети|يتي|Yeti
Cage Match|Бой в клетке|نزال القفص|Combate en jaula
Mosh Pit|Танцпол|ساحة الرقص الصاخب|Pogo de concierto
Telescope Array|Сеть телескопов|شبكة تلسكوبات|Red de telescopios
Intercontinental|Межконтинентальный|عابر للقارات|Intercontinental
Assassin's Creedless|Ниндзя без правил|متسلل بلا عهد|Sigilo sin credo
Grand Slam Opening|Идеальное начало|بداية مثالية|Apertura perfecta
Last Bullet Hero|Герой последней пули|بطل الرصاصة الأخيرة|Héroe de la última bala
Broke but Dangerous|На мели, но опасен|مفلس لكنه خطير|Sin blanca, pero peligroso
Quartermaster|Интендант|أمين المستودع|Intendente
Four Gun Shuffle|Четыре пушки по кругу|تبديل أربعة أسلحة|Baile de cuatro armas
Tectonic Plate|Тектоническая плита|صفيحة تكتونية|Placa tectónica
Eye of the Storm|Глаз бури|عين العاصفة|Ojo de la tormenta
Sanctuary|Убежище|ملاذ آمن|Santuario
Attack Helicopter|Боевой вертолёт|مروحية هجومية|Helicóptero de combate
Angel of Death|Тёмный ангел|الملاك المظلم|Ángel oscuro
Perpetual Motion|Вечный двигатель|حركة دائمة|Movimiento perpetuo
Money Printer|Печатный станок|طابعة النقود|Impresora de dinero
Hall of Echoes|Зал эха|قاعة الأصداء|Sala de ecos
Parallel Universe|Параллельная вселенная|كون موازٍ|Universo paralelo
Time Loop|Петля времени|حلقة زمنية|Bucle temporal
Unleashed|Сорвался с цепи|منطلق بلا قيود|Desatado
Serial Winner|Серийный победитель|فائز متسلسل|Ganador en serie
Feeding Frenzy|Пир акул|وليمة القروش|Festín de tiburones
Warlord's Tribute|Дань вождю|جزية القائد|Tributo del caudillo
Conqueror|Завоеватель|الفاتح|Conquistador
Titan Slayer|Победитель титанов|قاهر التيتان|Vencetitanes
Necrosis|Увядание|ذبول|Marchitamiento
World Eater Larva|Личинка пожирателя миров|يرقة آكل العوالم|Larva devoramundos
Mammoth Heart|Сердце мамонта|قلب الماموث|Corazón de mamut
Hydra Heart|Сердце гидры|قلب الهيدرا|Corazón de hidra
Tree of Life|Древо жизни|شجرة الحياة|Árbol de la vida
Diamond Skin|Алмазная кожа|جلد الألماس|Piel de diamante
Living Armor|Живая броня|درع حي|Armadura viviente
Overshield Engine|Генератор сверхщита|مولد الدرع الفائق|Motor de superescudo
Probability Cloud|Облако вероятности|سحابة الاحتمال|Nube de probabilidad
Afterimage|Остаточный образ|صورة لاحقة|Imagen residual
Hedgehog Supreme|Верховный ёж|القنفذ الأعلى|Erizo supremo
Perfect Reflection|Идеальное отражение|انعكاس مثالي|Reflejo perfecto
Rocket Sprinter|Ракетный спринтер|عدّاء صاروخي|Velocista cohete
Zero G|Невесомость|انعدام الوزن|Gravedad cero
Infinite Staircase|Бесконечная лестница|سلم لا نهائي|Escalera infinita
Charge of the Rhino|Атака носорога|هجمة وحيد القرن|Carga del rinoceronte
Sentinel|Страж|الحارس|Centinela
Death's Door|На волосок|على الحافة|Por los pelos
Phoenix Rage|Ярость феникса|غضب العنقاء|Furia de fénix
Locust Swarm|Туча саранчи|سرب جراد|Plaga de langostas
Predator Missiles|Ракеты-хищники|صواريخ مفترسة|Misiles depredadores
Mind Control Rounds|Пули-телепаты|رصاص التحكم بالعقل|Balas de control mental
Carpet of Fire|Огненный ковёр|بساط النار|Alfombra de fuego
Bunker Buster|Разрушитель бункеров|خارق المخابئ|Rompebúnkeres
Mini Nuke|Сверхбомбочка|قنبلة فائقة صغيرة|Superbombita
Superconductor|Сверхпроводник|موصل فائق|Superconductor
Storm in a Bottle|Буря в бутылке|عاصفة في زجاجة|Tormenta en una botella
Machine Gun Nest|Пулемётное гнездо|عش الرشاش|Nido de ametralladora
Vulcan Cannon|Пушка Вулкана|مدفع فولكان|Cañón Vulcano
Hydra Volley|Залп гидры|رشقة الهيدرا|Andanada hidra
Pentagram|Пятиконечная звезда|النجمة الخماسية|Estrella de cinco puntas
Janus|Янус|يانوس|Jano
Neutron Star Core|Ядро нейтронной звезды|نواة نجم نيوتروني|Núcleo de estrella de neutrones
Meteorite Rounds|Метеоритные пули|رصاص الحجر النيزكي|Balas de meteorito
Heavyweight Title|Титул тяжеловеса|لقب الوزن الثقيل|Título de peso pesado
Russian Doll Rounds|Пули-матрёшки|رصاص الدمى المتداخلة|Balas matrioska
Supernova Seeds|Семена сверхновой|بذور المستعر الأعظم|Semillas de supernova
Ammo Dump|Склад патронов|مستودع ذخيرة|Polvorín
Weapons Depot|Оружейный склад|مستودع أسلحة|Depósito de armas
Hyperspeed Reload|Гиперперезарядка|تلقيم فائق السرعة|Recarga hiperveloz
Dragon's Hoard|Сокровища дракона|كنز التنين|Tesoro del dragón
Luck Always Wins|Удача на моей стороне|الحظ دائمًا معي|La suerte manda
Guaranteed Pain|Гарантированный удар|ضربة مضمونة|Golpe garantizado
Obliterate|Стереть в пыль|سحق تام|Aniquilación
Brain Surgeon|Нейрохирург|جراح أعصاب|Neurocirujano
Puppet Master|Кукловод|محرك الدمى|Titiritero
Vanish|Исчезновение|اختفاء|Desvanecerse
Phase Shift|Сдвиг фазы|تحول الطور|Cambio de fase
Crimson Tide|Багровый прилив|المد القرمزي|Marea carmesí
Bottomless Appetite|Бездонный аппетит|شهية بلا قاع|Apetito sin fondo
Warp Drive|Варп-двигатель|محرك الالتواء|Motor de curvatura
Tsar Mines|Царь-мины|ألغام القيصر|Minas del zar
Extinction Hop|Прыжок динозавра|قفزة الديناصور|Salto jurásico
Dinosaur Stomp|Топот динозавра|دعسة الديناصور|Pisotón de dinosaurio
Ring of Fire|Кольцо огня|طوق النار|Círculo de fuego
Scorched Earth|Выжженная земля|أرض محروقة|Tierra quemada
Arctic Aura|Арктическая аура|هالة قطبية|Aura ártica
Fifth Symphony|Пятая симфония|السيمفونية الخامسة|Quinta sinfonía
Avalanche of Wins|Лавина побед|سيل انتصارات|Avalancha de victorias
Final Mercy|Последняя милость|الرحمة الأخيرة|Última piedad
Heavenly Wrath|Гнев небес|غضب السماء|Ira celestial
Laser Pointer of Doom|Лазерная указка судьбы|مؤشر ليزر الهلاك|Puntero láser fatal
Hoverboard|Ховерборд|لوح طائر|Aeropatín
Gun Rain|Дождь из пушек|مطر الأسلحة|Lluvia de armas
Whirlpool Gun|Пушка-водоворот|سلاح الدوامة|Arma remolino
Ogre Mode|Режим огра|وضع الغول|Modo ogro
Fairy Mode|Режим феи|وضع الجنية|Modo hada
Kraken Knife|Нож кракена|سكين الكراكن|Cuchillo kraken
Blender|Блендер|خلاط|Batidora
Cutlass Captain|Капитан с саблей|قبطان السيف|Capitán del alfanje
Shadow Assassin|Теневой ниндзя|نينجا الظل|Ninja de las sombras
Blood Knight|Алый рыцарь|الفارس الأحمر|Caballero rojo
Glacier Splitter|Раскалыватель ледников|شاقّ الجليد|Parteglaciares
Forge Master|Мастер кузни|سيد الحدادة|Maestro de la forja
Hurricane Blade|Ураганный клинок|نصل الإعصار|Hoja huracán
Titan Cleaver|Тесак титана|ساطور التيتان|Cuchilla de titán
Ambidextrous|Обе руки ведущие|بكلتا اليدين|Ambidiestro
Endless Combo|Нескончаемое комбо|كومبو بلا نهاية|Combo sin fin
Symphony of Destruction|Симфония разрушения|سيمفونية الدمار|Sinfonía de destrucción
Omnidirectional|Во все стороны|في كل الاتجاهات|Omnidireccional
Quantum Billiards|Квантовый бильярд|بلياردو كمومي|Billar cuántico
Spear of Destiny|Копьё судьбы|رمح القدر|Lanza del destino
Inferno Emperor|Император пламени|إمبراطور اللهب|Emperador infernal
Surface of the Sun|Поверхность солнца|سطح الشمس|Superficie del sol
Eternal Winter|Вечная зима|شتاء أبدي|Invierno eterno
Frozen Throne|Ледяной трон|عرش متجمد|Trono helado
Gladiator King|Король гладиаторов|ملك المصارعين|Rey gladiador
God's Telescope|Телескоп великана|تلسكوب العملاق|Telescopio supremo
One Punch|Один удар|لكمة واحدة|Un solo puñetazo
Ambush of the Century|Засада века|كمين القرن|Emboscada del siglo
All In|Ва-банк|كل شيء أو لا شيء|A por todas
Master of Arms|Знаток оружия|أستاذ السلاح|Maestro de armas
World Tree|Мировое древо|شجرة العالم|Árbol del mundo
Nirvana|Нирвана|نيرفانا|Nirvana
Valkyrie|Валькирия|فالكيري|Valquiria
Infinite Money|Бесконечные деньги|مال لا نهائي|Dinero infinito
Ouroboros|Уроборос|أوروبوروس|Uróboros
Broken Record|Заевшая пластинка|أسطوانة مشروخة|Disco rayado
Multiverse|Мультивселенная|الأكوان المتعددة|Multiverso
Bloodlust|Боевой азарт|شغف المعركة|Sed de batalla
Emperor's Guard|Гвардия императора|حرس الإمبراطور|Guardia del emperador
Kingslayer|Гроза королей|قاهر الملوك|Destronarreyes
Plague Bearer|Носитель напасти|حامل البلاء|Portador de la plaga
Leviathan Heart|Сердце левиафана|قلب اللوياثان|Corazón de leviatán
Fountain of Youth|Источник молодости|نبع الشباب|Fuente de la juventud
Celestial Barrier|Небесный барьер|حاجز سماوي|Barrera celestial
Bullet Time|Время пуль|زمن الرصاصة|Tiempo bala
Vengeance Incarnate|Воплощение мести|تجسيد الانتقام|Venganza encarnada
Mach Five|Пять махов|ماخ خمسة|Mach cinco
Escape Velocity|Космическая скорость|سرعة الإفلات|Velocidad de escape
Living Statue|Живая статуя|تمثال حي|Estatua viviente
Undying Rage|Неугасимая ярость|غضب لا يخمد|Furia inextinguible
Hornet Queen|Королева шершней|ملكة الدبابير|Reina avispón
Cruise Missiles|Крылатые ракеты|صواريخ جوالة|Misiles de crucero
World War Won|Большая победа|النصر الكبير|Guerra ganada
Chain of Command|Цепочка командования|سلسلة القيادة|Cadena de mando
Lightning Emperor|Император молний|إمبراطور البرق|Emperador del rayo
Bullet Printer 3000|Пулепринтер 3000|طابعة الرصاص 3000|Imprimebalas 3000
Collapsed Star|Схлопнувшаяся звезда|نجم منهار|Estrella colapsada
Sledge of Creation|Молот творения|مطرقة البدايات|Mazo de la creación
Thousand Needles|Тысяча игл|ألف إبرة|Mil agujas
Cambrian Explosion|Кембрийский взрыв|الانفجار الكامبري|Explosión cámbrica
Ammo Dimension|Измерение патронов|بُعد الذخيرة|Dimensión de munición
Loaded Universe|Заряженная вселенная|كون محشو|Universo cargado
Certain Death|Без промаха|بلا أي خطأ|Sin fallo
Terror of Helmets|Гроза голов|مُرعب الرؤوس|Terror de cabezas
Nosferatu's Heir|Наследник Носферату|وريث نوسفيراتو|Heredero de Nosferatu
Ghost Protocol|Протокол «Призрак»|بروتوكول الشبح|Protocolo fantasma
Ninth Planet|Девятая планета|الكوكب التاسع|Noveno planeta
Fifth Horseman|Пятый всадник|الفارس الخامس|Quinto jinete
Snowball Avalanche|Лавина снежков|انهيار كرات الثلج|Alud de bolas de nieve
Merciless|Безжалостный|بلا هوادة|Sin piedad
Big Laser in the Sky|Большой лазер в небе|ليزر كبير في السماء|Gran láser en el cielo
Black Friday|Чёрная пятница|يوم التخفيضات الكبرى|Viernes negro
Minefield Mogul|Минный магнат|قطب الألغام|Magnate de las minas
Legend of the Blade|Легенда клинка|أسطورة النصل|Leyenda de la hoja
Tsunami Edge|Лезвие цунами|حافة التسونامي|Filo tsunami
Heartless|Бессердечный|بلا قلب|Sin corazón
Midnight Duel|Полуночная дуэль|مبارزة منتصف الليل|Duelo a medianoche
Complete Arsenal|Полный арсенал|ترسانة كاملة|Arsenal completo
Perfect Run|Идеальный забег|جولة مثالية|Partida perfecta
Ricochet Singularity|Сингулярность рикошета|تفرد الارتداد|Singularidad de rebote
Heat Death|Угасание звёзд|انطفاء النجوم|Muerte térmica
Entropy|Энтропия|إنتروبيا|Entropía
Beyond the Horizon|За горизонтом|ما وراء الأفق|Más allá del horizonte
Fists of the Titan|Кулаки титана|قبضتا التيتان|Puños del titán
The First Shot|Первый выстрел|الطلقة الأولى|El primer disparo
Master of All Weapons|Мастер любого оружия|سيد كل الأسلحة|Maestro de todas las armas
Eternal Magazine|Вечный магазин|مخزن أبدي|Cargador eterno
Endless Echo|Бесконечное эхо|صدى لا ينتهي|Eco infinito
Warbringer|Вестник битвы|نذير المعركة|Heraldo de batalla
God Eater|Пожиратель легенд|ملتهم الأساطير|Devoraleyendas
Soul Fortress|Крепость души|حصن الروح|Fortaleza del alma
Heart of the Mountain|Сердце горы|قلب الجبل|Corazón de la montaña
Invisible King|Невидимый король|الملك الخفي|Rey invisible
Seraph|Серафим|الجناح المضيء|Serafín
Trillion Volts|Триллион вольт|تريليون فولت|Un billón de voltios
Weight of the World|Тяжесть мира|ثقل العالم|El peso del mundo
Milky Way|Млечный Путь|درب التبانة|Vía Láctea
Rain From Heaven|Дождь с небес|مطر من السماء|Lluvia del cielo
Total Collapse|Полный коллапс|انهيار تام|Colapso total
Big Crunch|Большое сжатие|الانسحاق العظيم|Gran colapso
Army of One|Армия из одного|جيش من شخص واحد|Ejército de uno
Unbroken|Несломленный|غير منكسر|Inquebrantado
Blade of Infinity|Клинок бесконечности|نصل اللانهاية|Hoja del infinito
Baseball Cap|Бейсболка|قبعة بيسبول|Gorra de béisbol
Top Hat|Цилиндр|قبعة عالية|Sombrero de copa
Beanie|Вязаная шапка|قبعة صوفية|Gorro de lana
Cowboy Hat|Ковбойская шляпа|قبعة راعي البقر|Sombrero vaquero
Party Hat|Праздничный колпак|قبعة الحفلة|Gorro de fiesta
Wizard Hat|Шляпа волшебника|قبعة الساحر|Sombrero de mago
Chef Hat|Поварской колпак|قبعة الطاهي|Gorro de chef
Viking Helmet|Шлем викинга|خوذة الفايكنغ|Casco vikingo
Propeller Cap|Кепка с пропеллером|قبعة بمروحة|Gorra con hélice
Bunny Ears|Заячьи уши|أذنا أرنب|Orejas de conejo
Pirate Hat|Пиратская шляпа|قبعة القرصان|Sombrero pirata
Santa Hat|Новогодний колпак|قبعة سانتا|Gorro navideño
Crown of Thorns|Терновый венец|تاج الأشواك|Corona de espinas
White Tee|Белая футболка|قميص أبيض|Camiseta blanca
Hoodie|Худи|سترة بقلنسوة|Sudadera
Tuxedo|Смокинг|بدلة رسمية|Esmoquin
Hawaiian|Гавайская рубашка|قميص هاواي|Camisa hawaiana
Striped Shirt|Полосатая рубашка|قميص مخطط|Camisa a rayas
Hazard Vest|Сигнальный жилет|سترة عاكسة|Chaleco reflectante
Jersey #10|Майка №10|قميص رقم 10|Camiseta n.º 10
Camo|Камуфляж|قميص مموّه|Camuflaje
Lab Coat|Лабораторный халат|معطف مختبر|Bata de laboratorio
Gold Suit|Золотой костюм|بدلة ذهبية|Traje dorado
Flannel|Клетчатая рубашка|قميص كاروهات|Camisa de cuadros
Space Suit|Скафандр|بدلة فضاء|Traje espacial
Superhero|Супергерой|بطل خارق|Superhéroe
Sneakers|Кеды|حذاء رياضي|Zapatillas
Boots|Ботинки|جزمة|Botas
Flippers|Ласты|زعانف|Aletas
Bunny Slippers|Тапочки-зайчики|خف الأرنب|Zapatillas de conejito
Gold Kicks|Золотые кроссовки|حذاء ذهبي|Zapatillas doradas
Clown Shoes|Клоунские ботинки|حذاء المهرج|Zapatos de payaso
Cowboy Boots|Ковбойские сапоги|جزمة راعي البقر|Botas vaqueras
High-Tops|Высокие кеды|حذاء بساق عالية|Zapatillas altas
Neon Runners|Неоновые кроссовки|حذاء نيون|Zapatillas de neón
Boxing Gloves|Боксёрские перчатки|قفازات ملاكمة|Guantes de boxeo
Work Gloves|Рабочие перчатки|قفازات عمل|Guantes de trabajo
Rubber Gloves|Резиновые перчатки|قفازات مطاطية|Guantes de goma
Cartoon Gloves|Мультяшные перчатки|قفازات كرتونية|Guantes de dibujos
Gold Gauntlets|Золотые рукавицы|قفازات ذهبية|Guanteletes dorados
Spiked Gloves|Перчатки с шипами|قفازات شائكة|Guantes con pinchos
Winter Mittens|Зимние варежки|قفازات شتوية|Manoplas de invierno
Robot Hands|Руки робота|يدا روبوت|Manos de robot
Lava Gloves|Лавовые перчатки|قفازات الحمم|Guantes de lava
Slime Gloves|Перчатки из слизи|قفازات سلايم|Guantes de slime
Sunglasses|Солнечные очки|نظارة شمسية|Gafas de sol
Mustache|Усы|شارب|Bigote
Scarf|Шарф|وشاح|Bufanda
Headphones|Наушники|سماعات|Auriculares
Bow Tie|Бабочка|ربطة فراشة|Pajarita
Gold Chain|Золотая цепь|سلسلة ذهبية|Cadena de oro
Clown Nose|Клоунский нос|أنف المهرج|Nariz de payaso
Eye Patch|Повязка на глаз|عصابة عين|Parche en el ojo
Bandana Mask|Маска-бандана|قناع باندانا|Pañuelo máscara
Balloon|Воздушный шарик|بالون|Globo
Monocle|Монокль|نظارة بعدسة واحدة|Monóculo
Flower|Цветок|زهرة|Flor
Backpack Antenna|Антенна на рюкзаке|هوائي الحقيبة|Antena de mochila
Hats|Шляпы|القبعات|Sombreros
Shirts|Одежда|الملابس|Ropa
Shoes|Обувь|الأحذية|Calzado
Gloves|Перчатки|القفازات|Guantes
Accessories|Аксессуары|الإكسسوارات|Accesorios
Wave|Помахать|تلويح|Saludar
Salute|Отдать честь|تحية|Saludo militar
Point|Указать|إشارة|Señalar
Clap|Хлопать|تصفيق|Aplaudir
Cheer|Ура!|تشجيع|Celebrar
Shrug|Пожать плечами|هز الكتفين|Encogerse
Facepalm|Рука-лицо|كف على الوجه|Facepalm
Laugh|Смех|ضحك|Reír
Disco|Диско|ديسكو|Disco
Robot|Робот|روبوت|Robot
Chicken|Цыплёнок|دجاجة|Pollito
Twirl|Кружиться|دوران|Girar
Cleaver|Тесак|ساطور|Cuchilla
Chainsaw|Бензопила|منشار آلي|Motosierra
Rifle|Винтовка|بندقية|Rifle
Pump Shotgun|Помповый дробовик|خرطوش بمضخة|Escopeta de corredera
Hunting Rifle|Охотничья винтовка|بندقية صيد|Rifle de caza
Blink Bullets|Скачущие пули|رصاص قافز|Balas parpadeantes
Quantum Pellets|Квантовая дробь|كريات كمومية|Perdigones cuánticos
Next Stop: You|Следующая остановка — ты|المحطة التالية: أنت|Próxima parada: tú
Portal Ammo|Портальные патроны|ذخيرة البوابات|Munición portal
Wormhole Magazine|Магазин-кротовина|مخزن الثقب الدودي|Cargador agujero de gusano
Everywhere At Once|Везде и сразу|في كل مكان دفعة واحدة|En todas partes a la vez
Teleport Round|Пуля-телепорт|طلقة الانتقال|Bala de teletransporte
Express Delivery|Экспресс-доставка|توصيل سريع|Entrega exprés
Beam Me Over|Телепортируй меня|انقلني إلى هناك|Teletranspórtame
Soap Shoes|Мыльные ботинки|أحذية صابونية|Zapatos de jabón
Waxed Floor|Натёртый пол|أرضية مشمّعة|Suelo encerado
Slide Rule|Правило скольжения|قاعدة الانزلاق|Regla del deslizamiento
Knee Pads|Наколенники|واقيات الركبة|Rodilleras
Human Bowling Ball|Человек-шар|كرة بولينغ بشرية|Bola de bolos humana
Baseball Slide|Бейсбольный подкат|انزلاق بيسبول|Barrida de béisbol
Curling Champion|Чемпион кёрлинга|بطل الكيرلنغ|Campeón de curling
Freight Slide|Товарный подкат|انزلاق القطار|Barrida de mercancías
Frictionless Soul|Душа без трения|روح بلا احتكاك|Alma sin fricción
Frog Legs|Лягушачьи лапки|أرجل ضفدع|Ancas de rana
Pogo Spirit|Дух пого-стика|روح عصا القفز|Espíritu saltarín
Kangaroo Coach|Тренер-кенгуру|مدرب الكنغر|Entrenador canguro
Moon Practice|Лунная тренировка|تدريب قمري|Práctica lunar
Rocket Frog|Ракетная лягушка|ضفدع صاروخي|Rana cohete
Launch Pad|Стартовая площадка|منصة الإطلاق|Plataforma de lanzamiento
Liftoff Shockwave|Ударный старт|موجة الإقلاع|Onda de despegue
Hero Landing|Геройское приземление|هبوط الأبطال|Aterrizaje heroico
One Giant Leap|Один гигантский прыжок|قفزة عملاقة واحدة|Un gran salto
Sturdy Umbrella|Крепкий зонт|مظلة متينة|Paraguas robusto
Quick Shield|Быстрый щит|درع سريع|Escudo rápido
Pot Lid Defense|Оборона крышкой|دفاع غطاء القدر|Defensa con tapadera
Safety Break|Безопасная пауза|استراحة آمنة|Pausa segura
Energy Barrier|Энергобарьер|حاجز الطاقة|Barrera de energía
Tennis Champion|Чемпион по теннису|بطل التنس|Campeón de tenis
Medic Shield|Щит медика|درع المسعف|Escudo médico
Guardian Drive|Двигатель стража|محرك الحارس|Motor guardián
Unbreakable Wall|Нерушимая стена|جدار لا ينكسر|Muro irrompible
Perfect Timing|Идеальный момент|توقيت مثالي|Momento perfecto
Ninja School|Школа ниндзя|مدرسة النينجا|Escuela ninja
Back|За спиной|الظهر|Espalda
Skins|Скины|الأشكال|Aspectos
Trails|Следы|الآثار|Estelas
Effects|Эффекты|المؤثرات|Efectos
Gun Styles|Вид оружия|أشكال السلاح|Estilos de arma
Cat Ears|Кошачьи ушки|أذنا قطة|Orejas de gato
Floating Crown|Парящая корона|تاج عائم|Corona flotante
Fire Mohawk|Огненный ирокез|عرف ناري|Cresta de fuego
Tiny UFO|Крошечное НЛО|طبق طائر صغير|Mini ovni
Traffic Cone|Дорожный конус|قمع مروري|Cono de tráfico
Cactus Friend|Друг-кактус|صديق الصبار|Amigo cactus
Rainbow Afro|Радужное афро|شعر أفرو ملوّن|Afro arcoíris
Rainbow Shirt|Радужная футболка|قميص قوس قزح|Camiseta arcoíris
Starry Night|Звёздная ночь|ليلة النجوم|Noche estrellada
Knight Armor|Рыцарские латы|درع الفارس|Armadura de caballero
Ninja Suit|Костюм ниндзя|بدلة النينجا|Traje ninja
Pizza Shirt|Футболка-пицца|قميص البيتزا|Camiseta de pizza
Flame Runners|Огненные кроссовки|أحذية اللهب|Zapatillas de llamas
Light-Up Sneakers|Мигающие кеды|أحذية مضيئة|Zapatillas con luces
Cloud Slippers|Тапочки-облака|خفّ الغيوم|Pantuflas de nube
Spring Shoes|Ботинки на пружинах|أحذية بنوابض|Zapatos con muelles
Frost Gloves|Морозные перчатки|قفازات الصقيع|Guantes de escarcha
Cat Paws|Кошачьи лапки|كفوف القطة|Patitas de gato
Magic Hands|Волшебные руки|أيدٍ سحرية|Manos mágicas
Pixel Shades|Пиксельные очки|نظارات بكسل|Gafas pixeladas
Ninja Mask|Маска ниндзя|قناع النينجا|Máscara ninja
Buddy Drone|Дрон-приятель|طائرة صديقة|Dron amigo
Pet Slime|Домашний слайм|سلايم أليف|Slime mascota
Lucky Coin|Счастливая монета|عملة الحظ|Moneda de la suerte
Bat Buddy|Летучий мышонок|خفاش صديق|Murciélago amigo
Star Orbit|Звёздная орбита|مدار النجوم|Órbita de estrellas
Hero Cape|Плащ героя|عباءة البطل|Capa de héroe
Rainbow Cape|Радужный плащ|عباءة قوس قزح|Capa arcoíris
Galaxy Cape|Плащ-галактика|عباءة المجرة|Capa galaxia
Butterfly Wings|Крылья бабочки|أجنحة الفراشة|Alas de mariposa
Dragon Wings|Крылья дракона|أجنحة التنين|Alas de dragón
Jetpack|Реактивный ранец|حقيبة نفاثة|Mochila cohete
Turtle Shell|Панцирь черепахи|صدفة السلحفاة|Caparazón de tortuga
Electric Guitar|Электрогитара|غيتار كهربائي|Guitarra eléctrica
Teddy Bear|Плюшевый мишка|دب محشو|Osito de peluche
Wind-Up Key|Заводной ключик|مفتاح لعبة|Llave de cuerda
Portal Ring|Кольцо портала|حلقة البوابة|Anillo portal
Surfboard|Доска для сёрфинга|لوح تزلج مائي|Tabla de surf
Moon Rocket|Лунная ракета|صاروخ القمر|Cohete lunar
Rainbow Flow|Радужный поток|تدفق قوس قزح|Flujo arcoíris
Galaxy Skin|Галактика|المجرة|Galaxia
Living Lava|Живая лава|حمم حية|Lava viva
Ocean Waves|Океанские волны|أمواج المحيط|Olas del océano
Digital Rain|Цифровой дождь|مطر رقمي|Lluvia digital
Disco Fever|Диско-лихорадка|حمى الديسكو|Fiebre disco
Thunderstorm|Гроза|عاصفة رعدية|Tormenta eléctrica
Candy Swirl|Карамельный вихрь|دوامة الحلوى|Remolino de caramelo
Wobbly Slime|Желейный слайм|سلايم مهتز|Slime gelatinoso
Friendly Ghost|Дружелюбное привидение|شبح ودود|Fantasma amistoso
Colour Shifter|Перелив цвета|متغير الألوان|Cambiacolores
Ice Crystal|Ледяной кристалл|بلورة جليد|Cristal de hielo
Neon Grid Suit|Неоновая сетка|شبكة نيون|Traje de neón
Solid Gold|Чистое золото|ذهب خالص|Oro macizo
Mirror Chrome|Зеркальный хром|كروم لامع|Cromo espejo
Zebra Stripes|Полоски зебры|خطوط الحمار الوحشي|Rayas de cebra
Tiger Stripes|Тигровые полоски|خطوط النمر|Rayas de tigre
Gold Plated|Позолота|مطلي بالذهب|Baño de oro
Rainbow Wave|Радужная волна|موجة قوس قزح|Onda arcoíris
Galaxy Blaster|Галактический бластер|بلاستر المجرة|Bláster galáctico
Lava Flow|Поток лавы|تدفق الحمم|Río de lava
Neon Pulse|Неоновый пульс|نبض النيون|Pulso de neón
Living Circuit|Живая микросхема|دائرة حية|Circuito vivo
Frozen|Лёд|متجمد|Congelada
Candy Cane|Карамельная трость|عصا الحلوى|Bastón de caramelo
Toy Blaster|Игрушечный бластер|بلاستر لعبة|Bláster de juguete
Pink Camo|Розовый камуфляж|تمويه وردي|Camuflaje rosa
Desert Camo|Пустынный камуфляж|تمويه الصحراء|Camuflaje desértico
Carbon Fibre|Карбон|ألياف الكربون|Fibra de carbono
Mirror Finish|Зеркальный блеск|لمعان المرآة|Acabado espejo
Polka Dots|В горошек|منقّط|Lunares
Pixel Party|Пиксельная вечеринка|حفلة بكسل|Fiesta de píxeles
Rainbow Trail|Радужный след|أثر قوس قزح|Estela arcoíris
Stardust|Звёздная пыль|غبار النجوم|Polvo de estrellas
Fire Steps|Огненные шаги|خطوات نارية|Pasos de fuego
Bubble Stream|Поток пузырей|سيل الفقاعات|Chorro de burbujas
Snowfall Trail|Снежный след|أثر الثلج|Estela de nieve
Electric Dash|Электрический след|أثر كهربائي|Estela eléctrica
Confetti Trail|След из конфетти|أثر القصاصات الملونة|Estela de confeti
Gold Dust|Золотая пыль|غبار الذهب|Polvo de oro
Toxic Slime Trail|Кислотная слизь|أثر السلايم السام|Rastro de baba tóxica
Shadow Smoke|Теневой дым|دخان الظل|Humo de sombra
Double Helix|Двойная спираль|لولب مزدوج|Doble hélice
Magic Circle|Магический круг|دائرة سحرية|Círculo mágico
Rainbow Ring|Радужное кольцо|حلقة قوس قزح|Anillo arcoíris
Storm Cloud|Грозовая тучка|سحابة عاصفة|Nube de tormenta
Little Planets|Маленькие планеты|كواكب صغيرة|Pequeños planetas
Orbiting Crystals|Кристаллы на орбите|بلورات دوّارة|Cristales en órbita
Ember Glow|Тлеющие искры|وهج الجمر|Brasas brillantes
Personal Snowfall|Личный снегопад|ثلج خاص|Nevada personal
Magic Sparkles|Волшебные искры|بريق سحري|Destellos mágicos
Banana Slip|Банановый занос|انزلاق الموز|Resbalón de plátano
Crowd Shield|Щит против толпы|درع الحشود|Escudo de multitudes
Back To Sender|Вернуть отправителю|إعادة إلى المرسل|De vuelta al remitente
Parkour Legend|Легенда паркура|أسطورة الباركور|Leyenda del parkour
`;
// English name -> { en, ru, ar, es }
export const NAMES = new Map(LIST.trim().split('\n').map((l) => { const [en, ru, ar, es] = l.split('|'); return [en, { en, ru, ar, es }]; }));
