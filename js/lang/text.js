// ============================================================
//  TEXT — every message of the game in the four languages, side by side:
//    key|English|Russian|Arabic|Spanish
//  Change or add a text = fill in all four columns (tests/i18n.test.mjs checks keys, parameters and plural forms).
//  {name} is a parameter. {n:...} picks a plural form of n (# = the number), forms separated by "/":
//    English, Spanish: one/other · Russian: one/few/many · Arabic: one/two/few/many/other
//  [Shift] is a key cap (only in texts shown with key caps). ¶ is a forced line break on a sign.
// ============================================================
const LINES = `
page.title|Bullet Change — Rooftop Battle|Bullet Change — битва на крышах|Bullet Change — معركة فوق الأسطح|Bullet Change — Batalla en las azoteas

lang.label|Language|Язык|اللغة|Idioma
lang.auto|Auto|Авто|تلقائي|Automático
player.anon|Player|Игрок|لاعب|Jugador

menu.tag|rooftop free-for-all · every kill changes your gun|каждый сам за себя на крышах · каждая победа меняет твоё оружие|الكل ضد الكل فوق الأسطح · كل فوز يغيّر سلاحك|todos contra todos en las azoteas · cada victoria cambia tu arma
menu.name|Name|Имя|الاسم|Nombre
menu.color|Color|Цвет|اللون|Color
menu.graphics|Graphics|Графика|الرسوميات|Gráficos
menu.high|High (best look)|Высокая (самая красивая)|عالية (أجمل مظهر)|Altos (mejor aspecto)
menu.medium|Medium|Средняя|متوسطة|Medios
menu.low|Low (phones / old PCs)|Низкая (для телефона)|منخفضة (للهواتف)|Bajos (para móviles)
menu.sens|Mouse sensitivity|Чувствительность мыши|حساسية الفأرة|Sensibilidad del ratón
menu.play|PLAY|ИГРАТЬ|العب|JUGAR
menu.tutorial|TUTORIAL|ОБУЧЕНИЕ|التدريب|TUTORIAL
menu.custom|CUSTOMIZATION|НАРЯДЫ|تخصيص المظهر|PERSONALIZAR
menu.install|INSTALL GAME|УСТАНОВИТЬ ИГРУ|ثبّت اللعبة|INSTALAR JUEGO
menu.installHint|To install: tap Share, then “Add to Home Screen”|Чтобы установить: нажми «Поделиться», затем «На экран „Домой“»|للتثبيت: اضغط «مشاركة» ثم «إضافة إلى الشاشة الرئيسية»|Para instalar: toca Compartir y luego «Añadir a pantalla de inicio»
full.on|FULL SCREEN|НА ВЕСЬ ЭКРАН|ملء الشاشة|PANTALLA COMPLETA
full.off|EXIT FULL SCREEN|ОБЫЧНЫЙ ЭКРАН|إنهاء ملء الشاشة|SALIR DE PANTALLA COMPLETA
menu.lobby|One public lobby · no codes · just jump in|Одна общая игра · без кодов · просто заходи|ساحة عامة واحدة · بلا رموز · ادخل والعب|Una sala pública · sin códigos · entra y juega
menu.touch|Left thumb: move · right thumb: look · lightning: run · sliding figure: slide · double arrow: leap · shield: block shots · ring: zoom · knife and gun buttons: change weapons (with upgrades) · star: your upgrade cards|Левый палец: движение · правый: обзор · молния: бег · фигурка: подкат · двойная стрелка: супер-прыжок · щит: блок выстрелов · кольцо: прицел · кнопки ножа и оружия: смена оружия (с улучшениями) · звезда: карточки улучшений|الإبهام الأيسر: الحركة · الأيمن: النظر · البرق: الجري · الشخص المنزلق: انزلاق · السهم المزدوج: وثبة · الدرع: صدّ الطلقات · الحلقة: التصويب · زرا السكين والسلاح: تبديل الأسلحة (مع الترقيات) · النجمة: بطاقات الترقية|Pulgar izquierdo: moverse · derecho: mirar · rayo: correr · figura: deslizarse · flecha doble: gran salto · escudo: bloquear disparos · anillo: apuntar · botones de cuchillo y arma: cambiar de arma (con mejoras) · estrella: tus cartas de mejora
menu.k.move|[WASD] move|[WASD] движение|[WASD] الحركة|[WASD] moverse
menu.k.run|[Shift] tap to run / walk (uses stamina)|[Shift] нажми: бег / шаг (тратит выносливость)|[Shift] اضغط للجري / المشي (يستهلك الطاقة)|[Shift] pulsa para correr / andar (gasta energía)
menu.k.jump|[Space] jump · again in the air to double jump|[Space] прыжок · ещё раз в воздухе — двойной прыжок|[Space] القفز · مرة أخرى في الهواء لقفزة مزدوجة|[Space] saltar · otra vez en el aire para el doble salto
menu.k.shoot|[LMB] shoot · [RMB] hold (or click) to zoom|[ЛКМ] огонь · [ПКМ] держи (или щёлкни), чтобы прицелиться|[زر الفأرة الأيسر] إطلاق · [الأيمن] اضغط مطولًا (أو انقر) للتقريب|[Clic izq.] disparar · [Clic der.] mantén (o pulsa) para el zoom
menu.k.reload|[R] reload|[R] перезарядка|[R] تلقيم|[R] recargar
menu.k.pick|[1]–[5] pick upgrade|[1]–[5] выбрать улучшение|[1]–[5] اختيار ترقية|[1]–[5] elegir mejora
menu.k.moves|[C] slide · [V] leap · [G] block shots|[C] подкат · [V] супер-прыжок · [G] блок выстрелов|[C] انزلاق · [V] وثبة · [G] صدّ الطلقات|[C] deslizarse · [V] gran salto · [G] bloquear disparos
menu.k.abil|[Q] [E] and [C] in the air: abilities (unlocked by upgrades)|[Q] [E], а в воздухе [C]: способности (открываются улучшениями)|[Q] [E] و[C] في الهواء: قدرات (تفتحها الترقيات)|[Q] [E] y [C] en el aire: habilidades (se desbloquean con mejoras)
menu.k.knife|[F] draw knife / back to gun (knife upgrades), click to swing|[F] достать нож / вернуть оружие (с улучшением ножа), щелчок — удар|[F] إخراج السكين / العودة للسلاح (بترقيات السكين)، انقر للضرب|[F] sacar el cuchillo / volver al arma (mejoras de cuchillo), clic para golpear
menu.k.weapons|[Mouse wheel] [X] or [1]–[4] rifle · shotgun · sniper · knife|[Колёсико] [X] или [1]–[4] винтовка · дробовик · снайперка · нож|[عجلة الفأرة] [X] أو [1]–[4] بندقية · خرطوش · قنص · سكين|[Rueda] [X] o [1]–[4] rifle · escopeta · francotirador · cuchillo
menu.k.tab|[Tab] scoreboard|[Tab] таблица счёта|[Tab] لوحة النتائج|[Tab] marcador
menu.k.chat|[Enter] chat · [B] emotes|[Enter] чат · [B] эмоции|[Enter] الدردشة · [B] التعابير|[Enter] chat · [B] gestos
menu.gallery|{n:# upgrade/# upgrades} to discover — lose them all when you die|{n:# улучшение/# улучшения/# улучшений} ждут тебя — выбьют из игры, и все пропадут|اكتشف {n:ترقية واحدة/ترقيتين/# ترقيات/# ترقية/# ترقية} — وتخسرها كلها عند إقصائك|{n:# mejora/# mejoras} por descubrir: las pierdes todas si te eliminan

ward.title|CUSTOMIZATION|НАРЯДЫ|تخصيص المظهر|PERSONALIZAR
ward.done|DONE|ГОТОВО|تم|LISTO
ward.random|RANDOM OUTFIT|СЛУЧАЙНЫЙ НАРЯД|مظهر عشوائي|ATUENDO AL AZAR
ward.none|None|Ничего|بدون|Nada
ward.note|Drag the player to turn them · everyone in the lobby sees your outfit|Потяни персонажа, чтобы повернуть · твой наряд видят все игроки|اسحب اللاعب لتدويره · يرى الجميع مظهرك|Arrastra al personaje para girarlo · todos en la sala ven tu atuendo

hud.cloaked|CLOAKED|НЕВИДИМОСТЬ|متخفٍّ|INVISIBLE
hud.hp|{hp} / {max}|{hp} / {max}|{hp} / {max}|{hp} / {max}
hud.hpShield|{hp} / {max}  +{sh} shield|{hp} / {max}  +{sh} щит|{hp} / {max}  درع +{sh}|{hp} / {max}  +{sh} escudo
hud.throw|Throw gun ×{n}|Бросок ×{n}|رمي السلاح ×{n}|Lanzar ×{n}
hud.dash|Dash|Рывок|اندفاع|Embestida
hud.slam|Ground pound|Удар о землю|ضربة الأرض|Pisotón
hud.slide|Slide|Подкат|انزلاق|Deslizar
hud.leap|Leap|Супер-прыжок|وثبة|Gran salto
hud.block|Block|Блок|صدّ|Bloqueo
hud.gun|Gun|Оружие|السلاح|Arma
hud.knife|Knife|Нож|سكين|Cuchillo
hud.glide|Glide (hold)|Планер (держи)|تحليق (اضغط مطولًا)|Planear (mantén)
hud.players|{n:# player/# players}|{n:# игрок/# игрока/# игроков}|{n:لاعب واحد/لاعبان/# لاعبين/# لاعبًا/# لاعب}|{n:# jugador/# jugadores}
hud.playersBots|{n:# player/# players} + bots|{n:# игрок/# игрока/# игроков} + боты|{n:لاعب واحد/لاعبان/# لاعبين/# لاعبًا/# لاعب} + روبوتات|{n:# jugador/# jugadores} + bots
hud.kd|{k} K · {d} D|В {k} · П {d}|ف {k} · خ {d}|V {k} · D {d}
hud.exit|EXIT TUTORIAL|ВЫЙТИ ИЗ ОБУЧЕНИЯ|الخروج من التدريب|SALIR DEL TUTORIAL
hud.chatPh|Say something… (Enter sends, Esc cancels)|Напиши что-нибудь… (Enter — отправить, Esc — отмена)|اكتب شيئًا… (Enter للإرسال، Esc للإلغاء)|Escribe algo… (Enter envía, Esc cancela)
hud.resume|CLICK TO RESUME|НАЖМИ, ЧТОБЫ ПРОДОЛЖИТЬ|انقر للمتابعة|HAZ CLIC PARA SEGUIR
hud.resumeTap|TAP TO RESUME|НАЖМИ, ЧТОБЫ ПРОДОЛЖИТЬ|اضغط للمتابعة|TOCA PARA SEGUIR
hud.resumeHint|Esc frees the mouse · Tab = scoreboard · Enter = chat · B = emotes|Esc освобождает мышь · Tab — счёт · Enter — чат · B — эмоции|Esc يحرر الفأرة · Tab النتائج · Enter الدردشة · B التعابير|Esc libera el ratón · Tab = marcador · Enter = chat · B = gestos
hud.paused|PAUSE|ПАУЗА|إيقاف مؤقت|PAUSA
hud.toMenu|MAIN MENU|ГЛАВНОЕ МЕНЮ|القائمة الرئيسية|MENÚ PRINCIPAL

card.choose|CHOOSE AN UPGRADE|ВЫБЕРИ УЛУЧШЕНИЕ|اختر ترقية|ELIGE UNA MEJORA
card.more|+{n} more|ещё {n}|+{n} أخرى|+{n} más
card.later|LATER|ПОЗЖЕ|لاحقًا|DESPUÉS
card.new|NEW: {list}|НОВОЕ: {list}|جديد: {list}|NUEVO: {list}
wp.shotgun|SHOTGUN|ДРОБОВИК|خرطوش|ESCOPETA
wp.sniper|SNIPER|СНАЙПЕРКА|قناصة|FRANCOTIRADOR
wp.knife|KNIFE|НОЖ|سكين|CUCHILLO

rar.c|Common|Обычное|عادي|Común
rar.u|Uncommon|Необычное|غير شائع|Poco común
rar.r|Rare|Редкое|نادر|Rara
rar.e|Epic|Эпическое|ملحمي|Épica
rar.l|Legendary|Легендарное|أسطوري|Legendaria
rar.m|Mythic|Мифическое|خرافي|Mítica

death.title|ELIMINATED|ТЕБЯ ВЫБИЛИ|تم إقصاؤك|ELIMINADO
death.by|eliminated by {name}|тебя выбил(а) {name}|أقصاك {name}|te ha eliminado {name}
death.fell|eliminated by {name} (knocked off the roof)|тебя выбил(а) {name} (сброс с крыши)|أقصاك {name} (أسقطك عن السطح)|te ha eliminado {name} (te tiró de la azotea)
death.head|eliminated by {name} (headshot)|тебя выбил(а) {name} (точно в голову)|أقصاك {name} (إصابة في الرأس)|te ha eliminado {name} (tiro a la cabeza)
death.knife|eliminated by {name} (knifed)|тебя выбил(а) {name} (ножом)|أقصاك {name} (بالسكين)|te ha eliminado {name} (con cuchillo)
death.shotgun|eliminated by {name} (shotgun)|тебя выбил(а) {name} (из дробовика)|أقصاك {name} (بالخرطوش)|te ha eliminado {name} (con escopeta)
death.sniper|eliminated by {name} (sniped)|тебя выбил(а) {name} (из снайперки)|أقصاك {name} (بالقناصة)|te ha eliminado {name} (con francotirador)
death.burned|you burned to a crisp|огонь оказался сильнее|غلبتك النار|el fuego pudo contigo
death.fellOff|you fell off the roof|ты падаешь с крыши|سقطت عن السطح|te caíste de la azotea
death.lost|{n:# upgrade/# upgrades} lost|потеряно: {n:# улучшение/# улучшения/# улучшений}|خسرت {n:ترقية واحدة/ترقيتين/# ترقيات/# ترقية/# ترقية}|{n:# mejora perdida/# mejoras perdidas}
death.resp|respawning in {t}|возвращение через {t}|تعود خلال {t}|vuelves en {t}

sb.title|ROOFTOP FREE-FOR-ALL|КАЖДЫЙ САМ ЗА СЕБЯ|الكل ضد الكل فوق الأسطح|TODOS CONTRA TODOS
sb.player|Player|Игрок|اللاعب|Jugador
sb.kills|Kills|Победы|فوز|Victorias
sb.deaths|Deaths|Поражения|خسارة|Derrotas
sb.ups|Upgrades|Улучшения|الترقيات|Mejoras
sb.bot|{name} [BOT]|{name} [БОТ]|{name} [روبوت]|{name} [BOT]

kf.join|joined the rooftops|теперь на крышах|انضم إلى الأسطح|se une a las azoteas
kf.left|left|выходит из игры|غادر|se ha ido
kf.burn|burned up|— огонь победил|غلبته النار|no pudo con el fuego
kf.fell|fell off the roof|падает с крыши|سقط عن السطح|se cayó de la azotea

an.free|+5 FREE UPGRADES|+5 УЛУЧШЕНИЙ В ПОДАРОК|+5 ترقيات مجانية|+5 MEJORAS GRATIS
an.life|EXTRA LIFE! ({n} left)|ЗАПАСНАЯ ЖИЗНЬ! (осталось {n})|حياة إضافية! (بقي {n})|¡VIDA EXTRA! (quedan {n})
an.block|BLOCKED!|ЗАБЛОКИРОВАНО!|تم الصدّ!|¡BLOQUEADO!
an.giant|GIANT SLAYER! +2 PICKS|ПОБЕДА НАД ВЕЛИКАНОМ! +2 ВЫБОРА|قاهر العمالقة! +2 اختيارات|¡MATAGIGANTES! +2 MEJORAS
an.s2|DOUBLE KILL|ДУБЛЬ!|فوز مزدوج|DOBLETE
an.s3|TRIPLE KILL|ХЕТ-ТРИК!|فوز ثلاثي|TRIPLETE
an.s4|RAMPAGE|НЕУДЕРЖИМО!|اندفاع كاسح|IMPARABLE
an.s5|UNSTOPPABLE|НЕ ОСТАНОВИТЬ!|لا يمكن إيقافك|NADIE TE FRENA
an.s7|GODLIKE|НЕВЕРОЯТНО!|مذهل للغاية|INCREÍBLE
an.s10|ROOFTOP LEGEND|ЛЕГЕНДА КРЫШ|أسطورة الأسطح|LEYENDA DE LA AZOTEA
an.fell|KNOCKED OFF!|ДОЛОЙ С КРЫШИ!|أسقطته عن السطح!|¡FUERA DE LA AZOTEA!
an.knife|SLICED!|КЛИНОК РЕШАЕТ!|ضربة نصل!|¡CORTE LIMPIO!
an.shotgun|BLASTED!|БА-БАХ!|طلقة مدوّية!|¡PUM, FUERA!
an.sniper|SNIPED!|ТОЧНО В ЦЕЛЬ!|قنص موفّق!|¡TIRO CERTERO!
an.head|HEADSHOT KILL|ТОЧНО В ГОЛОВУ!|إصابة في الرأس!|¡A LA CABEZA!
an.elim|ELIMINATED {name}|{name} ВЫБЫВАЕТ|تم إقصاء {name}|{name}, ELIMINADO
an.rarity|{rarity}!|{rarity}!|{rarity}!|¡{rarity}!
an.dodge|DODGED!|УВЕРНУЛСЯ!|تفاديتها!|¡ESQUIVADO!
an.stomp|STOMP!|ПРЫЖОК НА ГОЛОВУ!|قفزة على الرأس!|¡PISOTÓN!
an.blink|BLINK!|ТЕЛЕПОРТ!|انتقال آني!|¡TELETRANSPORTE!
an.tutorial|TUTORIAL|ОБУЧЕНИЕ|التدريب|TUTORIAL
an.reset|UPGRADES RESET|УЛУЧШЕНИЯ СБРОШЕНЫ|تمت إعادة ضبط الترقيات|MEJORAS REINICIADAS
an.count|{n}|{n}|{n}|{n}
an.fight|FIGHT!|В БОЙ!|ابدأ القتال!|¡A LUCHAR!
an.duelWon|YOU WIN THE DUEL!|ТЫ ПОБЕЖДАЕШЬ В ДУЭЛИ!|فزت بالمبارزة!|¡GANAS EL DUELO!
an.duelLost|DUEL LOST|ДУЭЛЬ ПРОИГРАНА|خسرت المبارزة|DUELO PERDIDO
an.pick5|PICK 5 UPGRADES|ВЫБЕРИ 5 УЛУЧШЕНИЙ|اختر 5 ترقيات|ELIGE 5 MEJORAS

msg.gotGun|New weapon: {gun}! Mouse wheel, X or 1-4 to switch weapons|Новое оружие: {gun}! Смена оружия: колёсико мыши, X или 1–4|سلاح جديد: {gun}! بدّل الأسلحة بعجلة الفأرة أو X أو 1–4|Arma nueva: {gun}. Cambia con la rueda del ratón, X o 1-4
msg.gotGunTap|New weapon: {gun}! Tap the gun button to switch weapons|Новое оружие: {gun}! Смена оружия: кнопка с оружием|سلاح جديد: {gun}! اضغط زر السلاح للتبديل|Arma nueva: {gun}. Toca el botón del arma para cambiar
msg.quality|Graphics set to “{q}” to keep the game smooth (change it in the menu)|Графика переключена на «{q}», чтобы игра шла плавно (можно изменить в меню)|تم ضبط الرسوميات على «{q}» لتعمل اللعبة بسلاسة (يمكنك تغييرها من القائمة)|Gráficos en «{q}» para que el juego vaya fluido (cámbialo en el menú)
msg.chatSafe|To keep you safe, links, e-mails, accounts and phone numbers are hidden in chat|Для твоей безопасности ссылки, почта, аккаунты и телефоны в чате скрываются|حفاظًا على سلامتك، تُخفى الروابط والبريد والحسابات وأرقام الهواتف في الدردشة|Para protegerte, el chat oculta enlaces, correos, cuentas y teléfonos
msg.duel|DUEL|ДУЭЛЬ|مبارزة|DUELO
msg.botPicked|{name} picked: {list}|{name} выбирает: {list}|اختيارات {name}: {list}|{name} elige: {list}

load.title|LOADING|ЗАГРУЗКА|جارٍ التحميل|CARGANDO
load.tutorial|TUTORIAL|ОБУЧЕНИЕ|التدريب|TUTORIAL
load.roofs|Building the training roofs|Строим учебные крыши|نبني أسطح التدريب|Construyendo las azoteas de práctica
load.join|Joining the rooftops|Поднимаемся на крыши|نصعد إلى الأسطح|Subiendo a las azoteas
load.shaders|Warming up shaders|Готовим графику|نجهّز الرسوميات|Preparando los gráficos
load.profile|Getting your profile|Загружаем твой профиль|نحضر ملفك الشخصي|Cargando tu perfil

net.connecting|Connecting to the city…|Подключаемся к городу…|نتصل بالمدينة…|Conectando con la ciudad…
net.hosting|Online · you are hosting the lobby|Онлайн · игру ведёшь ты|متصل · أنت تستضيف الساحة|En línea · tú alojas la sala
net.client|Online · connected to lobby|Онлайн · ты в общей игре|متصل · أنت في الساحة|En línea · conectado a la sala
net.hostLeft|Host left — migrating lobby…|Ведущий вышел — переносим игру…|غادر المضيف — ننقل الساحة…|El anfitrión se fue: moviendo la sala…
net.retry|Offline — playing with bots, retrying…|Нет связи — играем с ботами, пробуем снова…|غير متصل — نلعب مع الروبوتات ونعيد المحاولة…|Sin conexión: juegas con bots, reintentando…
net.handover|Handing the lobby to an active player…|Передаём игру активному игроку…|ننقل الساحة إلى لاعب نشط…|Pasando la sala a un jugador activo…
net.tutorial|Tutorial (only you)|Обучение (только ты)|التدريب (أنت وحدك)|Tutorial (solo tú)
net.offline|Offline — playing with bots|Без сети — играем с ботами|غير متصل — نلعب مع الروبوتات|Sin conexión: juegas con bots
net.joining|Joining a room…|Входим в комнату…|ندخل الغرفة…|Entrando en una sala…
net.noRoom|No room yet — playing with bots…|Комнаты пока нет — играем с ботами…|لا توجد غرفة بعد — نلعب مع الروبوتات…|Aún no hay sala: juegas con bots…
net.lost|Connection lost — playing with bots, reconnecting…|Связь пропала — играем с ботами, подключаемся снова…|انقطع الاتصال — نلعب مع الروبوتات ونعيد الاتصال…|Conexión perdida: juegas con bots, reconectando…
net.roomError|Could not enter the room — playing with bots, trying again…|Не удалось войти в комнату — играем с ботами, пробуем ещё раз…|تعذّر دخول الغرفة — نلعب مع الروبوتات ونحاول مجددًا…|No se pudo entrar en la sala: juegas con bots, reintentando…
net.room|Online · room of {n}|Онлайн · в комнате: {n}|متصل · في الغرفة: {n}|En línea · en la sala: {n}
net.roomBots|Online · room of {n} · you run the bots|Онлайн · в комнате: {n} · боты у тебя|متصل · في الغرفة: {n} · الروبوتات عندك|En línea · en la sala: {n} · tú llevas los bots

em.title|EMOTES|ЭМОЦИИ|التعابير|GESTOS
em.hint|press a key or click · B closes|нажми клавишу или щёлкни · B закрывает|اضغط مفتاحًا أو انقر · B للإغلاق|pulsa una tecla o haz clic · B cierra
em.dance|dance|танец|رقصة|baile

dm.title|TRAINING DUMMY|МАНЕКЕН|دمية تدريب|MUÑECO DE PRÁCTICA
dm.hit|hit me!|бей меня!|اضربني!|¡dame!
dm.dps|DAMAGE / s|УРОН / с|الضرر / ث|DAÑO / s
dm.kbs|KNOCKBACK / s|ОТБРОС / с|الدفع / ث|EMPUJE / s
pad.up|UPGRADE|УЛУЧШИТЬ|ترقية|MEJORA
pad.reset|RESET|СБРОС|إعادة|REINICIAR
pad.duel|DUEL|ДУЭЛЬ|مبارزة|DUELO

sign.welcome.t|WELCOME!|ПРИВЕТ!|أهلًا بك!|¡HOLA!
sign.welcome|This is the tutorial. ¶ WASD to move, mouse to look around.|Это обучение. ¶ Ходи на WASD, осматривайся мышью.|هذا هو التدريب. ¶ تحرّك بأزرار WASD وانظر حولك بالفأرة.|Esto es el tutorial. ¶ Muévete con WASD y mira con el ratón.
sign.run.t|RUN|БЕГ|اركض|CORRE
sign.run|Tap SHIFT to switch between running and walking. Running uses stamina (the yellow bar).|Нажми SHIFT, чтобы переключаться между бегом и шагом. Бег тратит выносливость (жёлтая полоска).|اضغط SHIFT للتبديل بين الجري والمشي. الجري يستهلك الطاقة (الشريط الأصفر).|Pulsa SHIFT para cambiar entre correr y andar. Correr gasta energía (la barra amarilla).
sign.jump.t|JUMP|ПРЫЖОК|اقفز|SALTA
sign.jump|Press SPACE to jump over the gap.|Нажми ПРОБЕЛ, чтобы перепрыгнуть пропасть.|اضغط المسافة للقفز فوق الفجوة.|Pulsa ESPACIO para saltar el hueco.
sign.double.t|DOUBLE JUMP|ДВОЙНОЙ ПРЫЖОК|قفزة مزدوجة|DOBLE SALTO
sign.double|Press SPACE again while in the air to jump a second time. Get up the wall!|Нажми ПРОБЕЛ ещё раз в воздухе, чтобы прыгнуть второй раз. Заберись на стену!|اضغط المسافة مرة أخرى في الهواء لتقفز ثانية. اصعد الجدار!|Pulsa ESPACIO otra vez en el aire para saltar de nuevo. ¡Sube el muro!
sign.gap.t|BIG GAP|БОЛЬШАЯ ПРОПАСТЬ|فجوة كبيرة|GRAN HUECO
sign.gap|Run (SHIFT), jump at the edge, then double jump. If you fall you come back here.|Разбегись (SHIFT), прыгни у края и сделай двойной прыжок. Упадёшь — вернёшься сюда.|اركض (SHIFT) واقفز عند الحافة ثم اقفز مرة ثانية. إذا سقطت تعود إلى هنا.|Corre (SHIFT), salta en el borde y haz doble salto. Si te caes, vuelves aquí.
sign.moves.t|SLIDE, LEAP, BLOCK|ПОДКАТ, ПРЫЖОК, БЛОК|انزلق وثِب وصُدّ|DESLIZA, SALTA, BLOQUEA
sign.moves|Hold a direction: C slides fast and low, V leaps high and far. G holds up a shield for a moment: shots from the front do nothing.|Беги и жми C — быстрый низкий подкат, V — прыжок высоко и далеко. G на миг поднимает щит: выстрелы спереди не страшны.|تحرك واضغط C لانزلاق سريع ومنخفض، وV لوثبة عالية وبعيدة. وG يرفع درعًا للحظة: الطلقات من الأمام لا تؤثر.|Muévete y pulsa C para deslizarte rápido, V para saltar alto y lejos. G levanta un escudo un momento: los disparos de frente no hacen nada.
sign.nice.t|NICE JUMPING!|ОТЛИЧНЫЙ ПРЫЖОК!|قفز رائع!|¡BUEN SALTO!
sign.nice|Weapons training is across the bridge.|Тренировка с оружием — за мостом.|تدريب الأسلحة على الجانب الآخر من الجسر.|El entrenamiento con armas está al cruzar el puente.
sign.ups.t|UPGRADES|УЛУЧШЕНИЯ|الترقيات|MEJORAS
sign.ups|Stand on the green pad to get upgrade cards, pick with 1-5 (or tap). In a match every kill gives you one. You lose them when you die!|Встань на зелёный круг и выбери карточку клавишами 1–5 (или касанием). В матче её даёт каждая победа. Выбьют — всё пропадёт!|قف على الدائرة الخضراء واختر بطاقة بالأزرار 1–5 (أو باللمس). في المباراة كل فوز يمنحك بطاقة. وتخسرها كلها عند إقصائك!|Pisa el círculo verde y elige carta con 1-5 (o tocando). En la partida, cada victoria te da una. ¡Las pierdes si te eliminan!
sign.shoot.t|SHOOTING|СТРЕЛЬБА|الرماية|DISPARAR
sign.shoot|LEFT CLICK shoots, RIGHT CLICK zooms, R reloads. The dummies show your average DAMAGE and KNOCKBACK per second.|ЛЕВАЯ КНОПКА — огонь, ПРАВАЯ — прицел, R — перезарядка. Манекены показывают средний УРОН и ОТБРОС в секунду.|الزر الأيسر للإطلاق، الأيمن للتقريب، R للتلقيم. تعرض الدمى متوسط الضرر والدفع في الثانية.|CLIC IZQUIERDO dispara, DERECHO hace zoom, R recarga. Los muñecos muestran tu DAÑO y EMPUJE medios por segundo.
sign.knife.t|KNIFE & ABILITIES|НОЖ И СПОСОБНОСТИ|السكين والقدرات|CUCHILLO Y PODERES
sign.knife|Got a knife upgrade? F draws the knife, click to slash. Some upgrades unlock abilities on Q, E and C.|Есть улучшение ножа? F достаёт нож, щелчок — удар. Некоторые улучшения дают способности на Q, E и C.|لديك ترقية سكين؟ زر F يخرج السكين، وانقر للضرب. بعض الترقيات تفتح قدرات على Q وE وC.|¿Tienes una mejora de cuchillo? F lo saca y con un clic golpeas. Algunas mejoras dan habilidades en Q, E y C.
sign.guns.t|SHOTGUN & SNIPER|ДРОБОВИК И СНАЙПЕРКА|الخرطوش والقناصة|ESCOPETA Y MIRA
sign.guns|Their upgrades give you new guns! MOUSE WHEEL, X or 1-4 switches: rifle, shotgun, sniper, knife. Zoom with the sniper.|Их улучшения дают новое оружие! КОЛЁСИКО, X или 1–4: винтовка, дробовик, снайперка, нож. Со снайперкой целься через прицел.|ترقياتهما تمنحك أسلحة جديدة! بدّل بعجلة الفأرة أو X أو 1–4: بندقية، خرطوش، قناصة، سكين. استخدم التقريب مع القناصة.|¡Sus mejoras te dan armas nuevas! Cambia con la RUEDA, X o 1-4: rifle, escopeta, francotirador, cuchillo. Con el francotirador, usa el zoom.
sign.duel.t|DUEL A BOT|ДУЭЛЬ С БОТОМ|بارز روبوتًا|DUELO CON UN BOT
sign.duel|Step on the red pad: you pick 5 upgrades, the bot gets 5 too, then you fight 1 on 1!|Встань на красный круг: ты выберешь 5 улучшений, бот тоже получит 5, и начнётся бой один на один!|قف على الدائرة الحمراء: تختار 5 ترقيات ويحصل الروبوت على 5، ثم تتبارزان واحدًا لواحد!|Pisa el círculo rojo: eliges 5 mejoras, el bot recibe otras 5 ¡y lucháis uno contra uno!
sign.chat.t|CHAT & EMOTES|ЧАТ И ЭМОЦИИ|الدردشة والتعابير|CHAT Y GESTOS
sign.chat|ENTER (or T) to chat: your text shows above your head. B opens the emotes: wave, dance and more.|ENTER (или T) — чат: текст появится над головой. B — эмоции: помаши, станцуй и не только.|زر ENTER (أو T) للدردشة: يظهر نصك فوق رأسك. زر B يفتح التعابير: لوّح وارقص وغيرها.|ENTER (o T) para el chat: tu texto sale sobre tu cabeza. B abre los gestos: saluda, baila y más.
sign.ready.t|READY?|ГОТОВ К ИГРЕ?|مستعد؟|¿TODO LISTO?
sign.ready|Press Esc and click EXIT TUTORIAL at the top to go back to the menu and play for real.|Нажми Esc и кнопку «ВЫЙТИ ИЗ ОБУЧЕНИЯ» вверху, чтобы вернуться в меню и сыграть по-настоящему.|اضغط Esc ثم زر «الخروج من التدريب» في الأعلى لتعود إلى القائمة وتبدأ اللعب الحقيقي.|Pulsa Esc y haz clic en SALIR DEL TUTORIAL, arriba, para volver al menú y jugar de verdad.

bb.0.a|BULLET|BULLET|BULLET|BULLET
bb.0.b|CHANGE|CHANGE|CHANGE|CHANGE
bb.1.a|NO|НЕ|ممنوع|NO
bb.1.b|FALLING PLEASE|ПАДАТЬ, ПОЖАЛУЙСТА|السقوط من فضلك|CAERSE, POR FAVOR
bb.2.a|UPGRADE|УЛУЧШАЙСЯ|طوّر سلاحك|MEJORA
bb.2.b|OR DIE TRYING|ИЛИ ХОТЯ БЫ ПОПРОБУЙ|أو حاول على الأقل|O AL MENOS INTÉNTALO
bb.3.a|JUMP!|ПРЫГАЙ!|اقفز!|¡SALTA!
bb.3.b|mind the gap|осторожно, пропасть|انتبه للفجوة|cuidado con el hueco
bb.4.a|ROOFTOP|КРЫШИ|الأسطح|AZOTEAS
bb.4.b|FREE FOR ALL|КАЖДЫЙ САМ ЗА СЕБЯ|الكل ضد الكل|TODOS CONTRA TODOS
bb.5.a|PEW PEW|ПИУ-ПИУ|بيو بيو|PIU PIU
bb.5.b|certified fun|веселье с гарантией|متعة مضمونة|diversión certificada

bot.k0|gg|gg, хорошая игра|لعبة جيدة|gg, bien jugado
bot.k1|good fight!|отличный бой!|نزال رائع!|¡buena pelea!
bot.k2|nice try!|хорошая попытка!|محاولة جيدة!|¡buen intento!
bot.k3|oops, sorry|ой, извини|عفوًا، آسف|uy, perdona
bot.k4|get off my roof!|брысь с моей крыши!|انزل عن سطحي!|¡fuera de mi azotea!
bot.k5|pew pew|пиу-пиу|بيو بيو|piu piu
bot.k6|close one!|еле-еле!|كانت قريبة!|¡por los pelos!
bot.k7|better luck next time|повезёт в другой раз|حظًا أوفر المرة القادمة|más suerte la próxima
bot.d0|nice shot|меткий выстрел|طلقة جميلة|buen tiro
bot.d1|gg|gg, хорошо сыграно|أحسنت اللعب|gg, bien hecho
bot.d2|how?!|как так?!|كيف؟!|¡¿cómo?!
bot.d3|I lagged|у меня лагало|تأخر الاتصال عندي|tuve lag
bot.d4|rematch?|реванш?|جولة أخرى؟|¿revancha?
bot.d5|ouch|ай|آخ|ay
bot.d6|not fair!|нечестно!|هذا ليس عدلًا!|¡no es justo!
bot.d7|wp|красиво сыграно|لعب ممتاز|muy bien

st.dmg|{p} damage|{p} к урону|الضرر {p}|{p} de daño
st.rate|{p} fire rate|{p} к скорострельности|سرعة الإطلاق {p}|{p} de cadencia
st.speed|{p} bullet speed|{p} к скорости пуль|سرعة الرصاص {p}|{p} de velocidad de bala
st.size|{p} bullet size|{p} к размеру пуль|حجم الرصاص {p}|{p} de tamaño de bala
st.life|{p} range|{p} к дальности|المدى {p}|{p} de alcance
st.spread|{p} spread|{p} к разбросу|تشتت الرصاص {p}|{p} de dispersión
st.spread.add|a bit more spread|разброс чуть больше|تشتت أكثر قليلًا|un poco más de dispersión
st.pellets|+{n:# bullet/# bullets} per shot|+{n:# пуля/# пули/# пуль} за выстрел|زيادة {n:رصاصة/رصاصتين/# رصاصات/# رصاصة/# رصاصة} لكل طلقة|+{n:# bala/# balas} por disparo
st.mag|{p} magazine|{p} к магазину|سعة المخزن {p}|{p} de cargador
st.reload.fast|{a} faster reload|перезарядка быстрее на {a}|تلقيم أسرع بنسبة {a}|recarga un {a} más rápida
st.reload.slow|{a} slower reload|перезарядка медленнее на {a}|تلقيم أبطأ بنسبة {a}|recarga un {a} más lenta
st.kb|{p} knockback|{p} к отбрасыванию|قوة الدفع {p}|{p} de empuje
st.kb.pull|bullets pull enemies toward you|пули притягивают врагов к тебе|الرصاص يجذب الخصوم نحوك|las balas atraen a los rivales hacia ti
st.bounce|+{n:# bounce/# bounces}|+{n:# отскок/# отскока/# отскоков}|زيادة {n:ارتداد واحد/ارتدادين/# ارتدادات/# ارتدادًا/# ارتداد}|+{n:# rebote/# rebotes}
st.pierce|bullets go through {n:# more enemy/# more enemies}|пули пробивают ещё {n:# врага/# врагов/# врагов}|الرصاص يخترق {n:خصمًا إضافيًا/خصمين إضافيين/# خصوم إضافيين/# خصمًا إضافيًا/# خصم إضافي}|las balas atraviesan {n:# rival más/# rivales más}
st.homing.1|slight homing|пули чуть-чуть доворачивают к цели|تتبع طفيف للهدف|leve seguimiento del blanco
st.homing.2|light homing|пули слегка доворачивают к цели|تتبع خفيف للهدف|ligero seguimiento del blanco
st.homing.3|homing bullets|самонаводящиеся пули|رصاص متتبع|balas teledirigidas
st.homing.4|strong homing|сильное самонаведение|تتبع قوي للهدف|fuerte seguimiento del blanco
st.homing.5|extreme homing|невероятное самонаведение|تتبع خارق للهدف|seguimiento extremo del blanco
st.explode.1|small explosions on hit|маленькие взрывы при попадании|انفجارات صغيرة عند الإصابة|pequeñas explosiones al impactar
st.explode.2|explosions on hit|взрывы при попадании|انفجارات عند الإصابة|explosiones al impactar
st.explode.3|big explosions on hit|большие взрывы при попадании|انفجارات كبيرة عند الإصابة|grandes explosiones al impactar
st.explode.4|huge explosions on hit|огромные взрывы при попадании|انفجارات ضخمة عند الإصابة|enormes explosiones al impactar
st.explode.5|gigantic explosions on hit|гигантские взрывы при попадании|انفجارات هائلة عند الإصابة|explosiones gigantescas al impactar
st.split|bullets split into {n} on hit|при попадании пуля делится: осколков — {n}|تنقسم الرصاصة عند الإصابة إلى {n}|las balas se dividen en {n} al impactar
st.cluster|bullets burst into {n} minis at the end of their range|в конце полёта пуля рассыпается: мини-пуль — {n}|تتناثر الرصاصة في نهاية مداها إلى {n} صغيرة|las balas estallan en {n} minis al final de su alcance
st.chain|hits chain lightning to {n:# enemy/# enemies}|молния перескакивает ещё на {n:# врага/# врагов/# врагов}|ينتقل البرق إلى {n:خصم واحد/خصمين/# خصوم/# خصمًا/# خصم}|el rayo salta a {n:# rival/# rivales}
st.burn|burns for {v} damage per second|поджигает: {v} урона в секунду|يحرق بضرر {v} في الثانية|quema con {v} de daño por segundo
st.freeze|hits slow by {a}|попадания замедляют на {a}|الإصابات تبطئ بنسبة {a}|los impactos ralentizan un {a}
st.lifesteal|heal {a} of the damage you deal|лечит на {a} нанесённого урона|تستعيد {a} من الضرر الذي تسببه|te cura el {a} del daño que haces
st.crit|{p} crit chance|{p} к шансу крита|فرصة الضربة الحرجة {p}|{p} de prob. de crítico
st.critMult|{p} crit damage|{p} к урону крита|ضرر الضربة الحرجة {p}|{p} de daño crítico
st.headMult|{p} headshot damage|{p} к урону в голову|ضرر إصابة الرأس {p}|{p} de daño a la cabeza
st.bgrav.down|bullets drop|пули летят дугой вниз|الرصاص يهبط أثناء الطيران|las balas caen en arco
st.bgrav.up|bullets float upward|пули всплывают вверх|الرصاص يطفو إلى الأعلى|las balas flotan hacia arriba
st.wave|wobbly bullets|пули виляют|رصاص متمايل|balas serpenteantes
st.accel|bullets speed up in flight|пули разгоняются в полёте|يتسارع الرصاص أثناء الطيران|las balas aceleran en vuelo
st.grow|bullets grow in flight|пули растут в полёте|يكبر الرصاص أثناء الطيران|las balas crecen en vuelo
st.boomerang|bullets fly back to you|пули возвращаются к тебе|يعود الرصاص إليك|las balas vuelven hacia ti
st.hole.1|small black holes on hit|маленькие чёрные дыры при попадании|ثقوب سوداء صغيرة عند الإصابة|pequeños agujeros negros al impactar
st.hole.2|black holes on hit|чёрные дыры при попадании|ثقوب سوداء عند الإصابة|agujeros negros al impactar
st.hole.3|giant black holes on hit|гигантские чёрные дыры при попадании|ثقوب سوداء عملاقة عند الإصابة|agujeros negros gigantes al impactar
st.recoil|every shot pushes you back|каждый выстрел толкает тебя назад|كل طلقة تدفعك إلى الخلف|cada disparo te empuja hacia atrás
st.sticky|bullets stick, then explode|пули прилипают, а потом взрываются|يلتصق الرصاص ثم ينفجر|las balas se pegan y luego explotan
st.nova|kills release a ring of {n} bullets|победа выпускает кольцо пуль: {n}|كل فوز يطلق حلقة من الرصاص: {n}|cada victoria lanza un anillo de {n} balas
st.killHeal|kills give {v} HP|победа даёт {v} здоровья|كل فوز يمنحك {v} من الصحة|cada victoria te da {v} de vida
st.deathBomb|you explode when you are eliminated|если тебя выбили, гремит взрыв|تنفجر عند إقصائك|explotas cuando te eliminan
st.move|{p} move speed|{p} к скорости бега и шага|سرعة الحركة {p}|{p} de velocidad
st.jump|{p} jump height|{p} к высоте прыжка|ارتفاع القفز {p}|{p} de altura de salto
st.jumps|+{n:# air jump/# air jumps}|+{n:# прыжок/# прыжка/# прыжков} в воздухе|زيادة {n:قفزة/قفزتين/# قفزات/# قفزة/# قفزة} في الهواء|+{n:# salto/# saltos} en el aire
st.maxHp|{p} max HP|{p} к запасу здоровья|الصحة القصوى {p}|{p} de vida máxima
st.regen|regenerate {v} HP per second|{v} здоровья в секунду|تستعيد {v} من الصحة في الثانية|recuperas {v} de vida por segundo
st.stam|{p} stamina|{p} к выносливости|الطاقة {p}|{p} de energía
st.stamRegen|{p} stamina recovery|{p} к восстановлению выносливости|استعادة الطاقة {p}|{p} de recuperación de energía
st.sprintCost.less|running costs {a} less stamina|бег тратит на {a} меньше выносливости|الجري يستهلك طاقة أقل بنسبة {a}|correr gasta un {a} menos de energía
st.sprintCost.more|running costs {a} more stamina|бег тратит на {a} больше выносливости|الجري يستهلك طاقة أكثر بنسبة {a}|correr gasta un {a} más de energía
st.sprintMult|{p} running speed|{p} к скорости бега|سرعة الجري {p}|{p} de velocidad al correr
st.grav.low|{a} lower gravity|гравитация слабее на {a}|جاذبية أقل بنسبة {a}|un {a} menos de gravedad
st.grav.high|{a} higher gravity|гравитация сильнее на {a}|جاذبية أكثر بنسبة {a}|un {a} más de gravedad
st.dash|dash (E)|рывок (E)|اندفاع (E)|embestida (E)
st.dash.fast|dash (E) with a much shorter cooldown|рывок (E) перезаряжается намного быстрее|اندفاع (E) بفترة انتظار أقصر بكثير|embestida (E) con mucha menos espera
st.throwN|throw your gun (Q): it bursts into {n} bullets|бросок оружия (Q): разлетается на пули — {n}|ارمِ سلاحك (Q): يتناثر إلى {n} رصاصة|lanza tu arma (Q): estalla en {n} balas
st.throwCd|{a} shorter throw cooldown|бросок готов на {a} быстрее|فترة انتظار الرمي أقصر بنسبة {a}|un {a} menos de espera para lanzar
st.armor.less|take {a} less damage|получаешь на {a} меньше урона|تتلقى ضررًا أقل بنسبة {a}|recibes un {a} menos de daño
st.armor.more|take {a} more damage|получаешь на {a} больше урона|تتلقى ضررًا أكثر بنسبة {a}|recibes un {a} más de daño
st.thorns|attackers take {a} of the damage|атакующий получает {a} урона обратно|يتلقى المهاجم {a} من الضرر|quien te ataca recibe el {a} del daño
st.thornDmg|attackers take {v} damage back|атакующий получает {v} урона в ответ|يتلقى المهاجم {v} من الضرر ردًا عليه|quien te ataca recibe {v} de daño
st.slide|{p} slide speed (C)|{p} к скорости подката (C)|سرعة الانزلاق (C) {p}|{p} de velocidad al deslizarte (C)
st.slideCd|slide again {a} sooner|следующий подкат на {a} раньше|انزلاق جديد أسرع بنسبة {a}|vuelves a deslizarte un {a} antes
st.slideDmg|sliding into enemies deals {v} damage|подкат во врага: {v} урона|الانزلاق نحو الخصوم يسبب {v} ضررًا|deslizarte contra rivales hace {v} de daño
st.leap|{p} leap power (V)|{p} к силе супер-прыжка (V)|قوة الوثبة (V) {p}|{p} de fuerza del gran salto (V)
st.leapCd|leap is ready {a} sooner|супер-прыжок готов на {a} раньше|الوثبة جاهزة أسرع بنسبة {a}|gran salto listo un {a} antes
st.leapBoom|leaping sends out a {v} damage shockwave|супер-прыжок даёт ударную волну: {v} урона|الوثبة تطلق موجة صدمة بضرر {v}|el gran salto lanza una onda de {v} de daño
st.guard|block (G) lasts {v} s longer|блок (G) держится на {v} с дольше|الصدّ (G) يدوم {v} ث أكثر|el bloqueo (G) dura {v} s más
st.guardCd|block (G) is ready {a} sooner|блок (G) готов на {a} раньше|الصدّ (G) جاهز أسرع بنسبة {a}|bloqueo (G) listo un {a} antes
st.parry|blocked shots send {a} of their damage back|блок возвращает {a} урона стрелявшему|الطلقات المصدودة تعيد {a} من ضررها|los disparos bloqueados devuelven el {a} del daño
st.guardHeal|blocking a shot heals {v} HP|удачный блок лечит на {v}|صدّ طلقة يستعيد {v} من الصحة|bloquear un disparo cura {v} de vida
st.warp|bullets teleport to enemies ahead or through a wall, {n:# time/# times}|пули телепортируются к врагу впереди или сквозь стену: {n:# раз/# раза/# раз}|ينتقل الرصاص آنيًا إلى الخصم أمامه أو عبر الجدار {n:مرة واحدة/مرتين/# مرات/# مرة/# مرة}|las balas se teletransportan al rival de delante o a través de un muro {n:# vez/# veces}
st.tpLast|the last bullet of the magazine teleports you to where it lands|последняя пуля магазина переносит тебя туда, куда попала|آخر رصاصة في المخزن تنقلك إلى مكان سقوطها|la última bala del cargador te lleva a donde cae
st.reflect|reflect {a} of incoming damage|отражает {a} входящего урона|يعكس {a} من الضرر القادم|reflejas el {a} del daño recibido
st.scale.small|you are {a} smaller|ты меньше на {a}|حجمك أصغر بنسبة {a}|eres un {a} más pequeño
st.scale.big|you are {a} bigger|ты больше на {a}|حجمك أكبر بنسبة {a}|eres un {a} más grande
st.orbit|+{n:# orb/# orbs} circling you|+{n:# шар/# шара/# шаров} вокруг тебя|{n:كرة تدور/كرتان تدوران/# كرات تدور/# كرة تدور/# كرة تدور} حولك|+{n:# orbe/# orbes} a tu alrededor
st.luck|{a} chance to fire 4 bonus bullets|шанс {a} выпустить 4 лишние пули|فرصة {a} لإطلاق 4 رصاصات إضافية|{a} de probabilidad de 4 balas extra
st.rainbow|rainbow bullets|радужные пули|رصاص بألوان قوس قزح|balas arcoíris
st.confetti|confetti on hit|конфетти при попадании|قصاصات ملونة عند الإصابة|confeti al impactar
st.ghost|bullets pass through walls|пули проходят сквозь стены|الرصاص يخترق الجدران|las balas atraviesan paredes
st.back|also fires {n:# bullet/# bullets} backwards|стреляет и назад: {n:# пуля/# пули/# пуль}|يطلق أيضًا {n:رصاصة/رصاصتين/# رصاصات/# رصاصة/# رصاصة} إلى الخلف|también dispara {n:# bala/# balas} hacia atrás
st.fan|bullets fly in a fan|пули летят веером|يطير الرصاص على شكل مروحة|las balas salen en abanico
st.glide|glide (hold Space)|планируй (держи пробел)|تحليق (اضغط المسافة مطولًا)|planeas (mantén Espacio)
st.slam|ground pound (C)|удар о землю (C)|ضربة الأرض (C)|pisotón (C)
st.slam.strong|ground pound (C), extra strong|мощный удар о землю (C)|ضربة أرض قوية جدًا (C)|pisotón (C) extrafuerte
st.airDmg|{p} damage in the air|{p} к урону в воздухе|الضرر في الهواء {p}|{p} de daño en el aire
st.berserk|{p} damage below 40% HP|{p} к урону, если здоровья меньше 40%|الضرر عندما تقل صحتك عن 40% {p}|{p} de daño con menos del 40 % de vida
st.sprintDmg|{p} damage while running|{p} к урону на бегу|الضرر أثناء الجري {p}|{p} de daño al correr
st.stillDmg|{p} damage while standing still|{p} к урону, если стоишь на месте|الضرر أثناء الوقوف {p}|{p} de daño al estar quieto
st.lastShot|{p} damage on the last bullet of the magazine|{p} к урону последней пули магазина|ضرر آخر رصاصة في المخزن {p}|{p} de daño en la última bala del cargador
st.firstShot|{p} damage on the first bullet of the magazine|{p} к урону первой пули магазина|ضرر أول رصاصة في المخزن {p}|{p} de daño en la primera bala del cargador
st.stamOnHit|hits give {v} stamina|попадания дают {v} выносливости|كل إصابة تمنح {v} من الطاقة|cada impacto da {v} de energía
st.hpOnHit|hits heal {v} HP|попадания лечат на {v}|كل إصابة تستعيد {v} من الصحة|cada impacto cura {v} de vida
st.reloadNova|reloading fires a ring of {n} bullets|перезарядка выпускает кольцо пуль: {n}|التلقيم يطلق حلقة من الرصاص: {n}|recargar lanza un anillo de {n} balas
st.mine|reloading drops {n:# mine/# mines}|перезарядка оставляет {n:# мину/# мины/# мин}|التلقيم يترك {n:لغمًا/لغمين/# ألغام/# لغمًا/# لغم}|recargar suelta {n:# mina/# minas}
st.shield|+{v} shield that recharges|+{v} к щиту, он восстанавливается|درع +{v} يتجدد|+{v} de escudo que se recarga
st.dodge|{a} chance to dodge a hit|шанс {a} увернуться от попадания|فرصة {a} لتفادي الإصابة|{a} de probabilidad de esquivar
st.momentum|{p} damage per kill this life|{p} к урону за каждую победу подряд|الضرر لكل فوز دون إقصائك {p}|{p} de daño por victoria sin caer
st.adrenaline|hits make you {a} faster|попадания ускоряют тебя на {a}|كل إصابة تزيد سرعتك بنسبة {a}|los impactos te hacen un {a} más rápido
st.stomp|jumping on heads deals {v} damage|прыжок врагу на голову: {v} урона|القفز على رؤوس الخصوم يسبب {v} ضررًا|saltar sobre cabezas hace {v} de daño
st.jumpBoom|air jumps send out a {v} damage shockwave|прыжок в воздухе даёт ударную волну: {v} урона|القفز في الهواء يطلق موجة بضرر {v}|los saltos en el aire lanzan una onda de {v} de daño
st.dashHit|dashing into enemies deals {v} damage|рывок во врага: {v} урона|الاندفاع نحو الخصوم يسبب {v} ضررًا|embestir a rivales hace {v} de daño
st.coldAura|enemies near you are {a} slower|враги рядом медленнее на {a}|الخصوم القريبون أبطأ بنسبة {a}|los rivales cercanos van un {a} más lentos
st.fireTrail|leave a burning trail ({v} damage per second)|горящий след ({v} урона в секунду)|تترك أثرًا مشتعلًا ({v} ضرر في الثانية)|dejas un rastro ardiente ({v} de daño por segundo)
st.bigShot|every 5th shot is huge and deals {p} damage|каждый 5-й выстрел огромный: {p} к урону|كل خامس طلقة ضخمة وضررها {p}|cada 5.º disparo es enorme: {p} de daño
st.execute|hits finish off enemies below {a} HP|попадание сразу выбивает врага, если здоровья меньше {a}|الإصابة تُقصي من تقل صحته عن {a}|los impactos eliminan a rivales con menos del {a} de vida
st.thunder|crits call down lightning for {v} damage|криты вызывают молнию: {v} урона|الضربات الحرجة تستدعي برقًا بضرر {v}|los críticos llaman un rayo de {v} de daño
st.cloak|stand still to turn invisible|замри, чтобы стать невидимкой|قف ثابتًا لتصبح خفيًا|quédate quieto para ser invisible
st.cloak.fast|stand still briefly to turn invisible|замри на миг, чтобы стать невидимкой|قف ثابتًا لحظة لتصبح خفيًا|quédate quieto un instante para ser invisible
st.killReload|kills reload your gun|победа перезаряжает оружие|كل فوز يلقّم سلاحك|cada victoria recarga tu arma
st.killHole|kills open a black hole|победа открывает чёрную дыру|كل فوز يفتح ثقبًا أسود|cada victoria abre un agujero negro
st.strike|an orbital laser hits the nearest enemy for {v} every 6 s|орбитальный лазер бьёт ближайшего врага каждые 6 с: {v} урона|ليزر مداري يصيب أقرب خصم بضرر {v} كل 6 ثوانٍ|un láser orbital golpea al rival más cercano con {v} cada 6 s
st.extraLife|+{n:# extra life/# extra lives}|+{n:# запасная жизнь/# запасные жизни/# запасных жизней}|{n:حياة إضافية/حياتان إضافيتان/# أرواح إضافية/# حياة إضافية/# حياة إضافية}|+{n:# vida extra/# vidas extra}
st.expireBoom|bullets explode at the end of their range|пули взрываются в конце полёта|ينفجر الرصاص في نهاية مداه|las balas explotan al final de su alcance
st.knife|knife +{v} damage|нож: +{v} урона|سكين: ضرر +{v}|cuchillo: +{v} de daño
st.knifeKb|{p} knife knockback|{p} к отбрасыванию ножом|قوة دفع السكين {p}|{p} de empuje del cuchillo
st.knifeKb.pull|knife hits pull enemies in|удар ножом притягивает врагов|ضربة السكين تجذب الخصوم|el cuchillo atrae a los rivales
st.knifeCd.fast|knife swings {a} faster|удары ножом быстрее на {a}|ضربات السكين أسرع بنسبة {a}|golpes de cuchillo un {a} más rápidos
st.knifeCd.slow|knife swings {a} slower|удары ножом медленнее на {a}|ضربات السكين أبطأ بنسبة {a}|golpes de cuchillo un {a} más lentos
st.knifeRange|{p} knife reach|{p} к длине удара ножом|مدى السكين {p}|{p} de alcance del cuchillo
st.knifeSwap|switch weapons {a} faster|смена оружия быстрее на {a}|تبديل الأسلحة أسرع بنسبة {a}|cambias de arma un {a} más rápido
st.knifeSpd|{p} speed with the knife out|{p} к скорости с ножом в руке|السرعة والسكين في يدك {p}|{p} de velocidad con el cuchillo en mano
st.knifeWave|+{n:# slash wave/# slash waves} per swing|+{n:# волна/# волны/# волн} за удар ножом|زيادة {n:موجة/موجتين/# موجات/# موجة/# موجة} لكل ضربة سكين|+{n:# onda/# ondas} por golpe de cuchillo
st.wavePierce|slash waves go through enemies|волны ножа проходят сквозь врагов|موجات السكين تخترق الخصوم|las ondas atraviesan a los rivales
st.knifeCrit|{p} knife crit chance|{p} к шансу крита ножом|فرصة الضربة الحرجة بالسكين {p}|{p} de prob. de crítico con cuchillo
st.knifeLeech|knife hits heal {a} of the damage|удар ножом лечит на {a} урона|ضربة السكين تستعيد {a} من الضرر|el cuchillo cura el {a} del daño
st.knifeArmor|take {a} less damage with the knife out|с ножом в руке на {a} меньше урона|ضرر أقل بنسبة {a} والسكين في يدك|un {a} menos de daño con el cuchillo en mano
st.waveDmg|{p} slash wave damage|{p} к урону волн ножа|ضرر موجات السكين {p}|{p} de daño de las ondas
st.waveSize|{p} slash wave size|{p} к размеру волн ножа|حجم موجات السكين {p}|{p} de tamaño de las ondas
st.waveSpeed|{p} slash wave speed|{p} к скорости волн ножа|سرعة موجات السكين {p}|{p} de velocidad de las ondas
st.shotgun|shotgun +{v} damage|дробовик: +{v} урона|خرطوش: ضرر +{v}|escopeta: +{v} de daño
st.sgRate|{p} shotgun fire rate|{p} к скорострельности дробовика|سرعة إطلاق الخرطوش {p}|{p} de cadencia de escopeta
st.sgReload.fast|{a} faster shotgun reload|перезарядка дробовика быстрее на {a}|تلقيم الخرطوش أسرع بنسبة {a}|recarga de escopeta un {a} más rápida
st.sgReload.slow|{a} slower shotgun reload|перезарядка дробовика медленнее на {a}|تلقيم الخرطوش أبطأ بنسبة {a}|recarga de escopeta un {a} más lenta
st.sgMag|{p} shotgun shells|{p} к патронам дробовика|سعة الخرطوش {p}|{p} de cartuchos
st.sgPellets|+{n:# pellet/# pellets} per blast|+{n:# дробинка/# дробинки/# дробинок} за выстрел|زيادة {n:خردقة/خردقتين/# خردقات/# خردقة/# خردقة} لكل طلقة|+{n:# perdigón/# perdigones} por disparo
st.sgSpread.tight|{a} tighter blast|дробь летит кучнее на {a}|تشتت الخردق أقل بنسبة {a}|perdigones un {a} más juntos
st.sgSpread.wide|{a} wider blast|дробь летит шире на {a}|تشتت الخردق أوسع بنسبة {a}|perdigones un {a} más abiertos
st.sgKb|{p} shotgun knockback|{p} к отбрасыванию дробовиком|قوة دفع الخرطوش {p}|{p} de empuje de escopeta
st.sgRange|{p} shotgun range|{p} к дальности дробовика|مدى الخرطوش {p}|{p} de alcance de escopeta
st.sgSpd|{p} speed with the shotgun out|{p} к скорости с дробовиком в руках|السرعة والخرطوش في يدك {p}|{p} de velocidad con la escopeta en mano
st.sgArmor|take {a} less damage with the shotgun out|с дробовиком в руках на {a} меньше урона|ضرر أقل بنسبة {a} والخرطوش في يدك|un {a} menos de daño con la escopeta en mano
st.sgLeech|shotgun hits heal {a} of the damage|попадания дробовика лечат на {a} урона|إصابات الخرطوش تستعيد {a} من الضرر|la escopeta cura el {a} del daño
st.sniper|sniper +{v} damage|снайперка: +{v} урона|قناصة: ضرر +{v}|francotirador: +{v} de daño
st.snRate|{p} sniper fire rate|{p} к скорострельности снайперки|سرعة إطلاق القناصة {p}|{p} de cadencia de francotirador
st.snReload|{a} faster sniper reload|перезарядка снайперки быстрее на {a}|تلقيم القناصة أسرع بنسبة {a}|recarga de francotirador un {a} más rápida
st.snMag|+{n:# sniper round/# sniper rounds}|+{n:# патрон/# патрона/# патронов} снайперки|زيادة {n:رصاصة/رصاصتين/# رصاصات/# رصاصة/# رصاصة} للقناصة|+{n:# bala/# balas} de francotirador
st.snHead|{p} sniper headshot damage|{p} к урону снайперки в голову|ضرر القناصة في الرأس {p}|{p} de daño a la cabeza con francotirador
st.snPierce|sniper shots go through {n:# more enemy/# more enemies}|снайперка пробивает ещё {n:# врага/# врагов/# врагов}|رصاص القناصة يخترق {n:خصمًا إضافيًا/خصمين إضافيين/# خصوم إضافيين/# خصمًا إضافيًا/# خصم إضافي}|el francotirador atraviesa {n:# rival más/# rivales más}
st.snSpeed|{p} sniper bullet speed|{p} к скорости пуль снайперки|سرعة رصاص القناصة {p}|{p} de velocidad de bala de francotirador
st.snCrit|{p} sniper crit chance|{p} к шансу крита снайперки|فرصة الضربة الحرجة للقناصة {p}|{p} de prob. de crítico de francotirador
st.snSpd|{p} speed with the sniper out|{p} к скорости со снайперкой в руках|السرعة والقناصة في يدك {p}|{p} de velocidad con el francotirador en mano
st.snLeech|sniper hits heal {a} of the damage|попадания снайперки лечат на {a} урона|إصابات القناصة تستعيد {a} من الضرر|el francotirador cura el {a} del daño
st.snSteady|{a} steadier sniper shots without zoom|без прицела снайперка точнее на {a}|القناصة أدق بنسبة {a} بلا تقريب|disparos sin zoom un {a} más firmes
st.snCharge|{p} sniper damage while zoomed in|{p} к урону снайперки через прицел|ضرر القناصة مع التقريب {p}|{p} de daño de francotirador con zoom
st.combo|{p} damage per hit in a row (up to 10 hits)|{p} к урону за каждое попадание подряд (до 10)|الضرر لكل إصابة متتالية {p} (حتى 10 إصابات)|{p} de daño por impacto seguido (hasta 10)
st.bounceDmg|{p} damage per bounce|{p} к урону за отскок|الضرر لكل ارتداد {p}|{p} de daño por rebote
st.pierceDmg|{p} damage per enemy gone through|{p} к урону за каждого пробитого врага|الضرر لكل خصم مخترق {p}|{p} de daño por rival atravesado
st.vsBurn|{p} damage to burning enemies|{p} к урону по горящим врагам|الضرر على الخصوم المشتعلين {p}|{p} de daño a rivales en llamas
st.vsSlow|{p} damage to slowed enemies|{p} к урону по замедленным врагам|الضرر على الخصوم المبطّئين {p}|{p} de daño a rivales ralentizados
st.hpDmg|hits also deal {a} of the enemy's current HP|попадания снимают ещё {a} текущего здоровья врага|كل إصابة تخصم أيضًا {a} من صحة الخصم الحالية|cada impacto quita además el {a} de la vida actual del rival
st.nearDmg|{p} damage within 10 m|{p} к урону ближе 10 м|الضرر ضمن 10 أمتار {p}|{p} de daño a menos de 10 m
st.farDmg|{p} damage beyond 35 m|{p} к урону дальше 35 м|الضرر أبعد من 35 مترًا {p}|{p} de daño a más de 35 m
st.killSpeed|{p} speed for 5 s after a kill|{p} к скорости на 5 с после победы|السرعة لمدة 5 ثوانٍ بعد كل فوز {p}|{p} de velocidad 5 s tras una victoria
st.killRage|{p} fire rate for 5 s after a kill|{p} к скорострельности на 5 с после победы|سرعة الإطلاق لمدة 5 ثوانٍ بعد كل فوز {p}|{p} de cadencia 5 s tras una victoria
st.killShield|kills give {v} shield|победа даёт {v} щита|كل فوز يمنح درعًا بمقدار {v}|cada victoria da {v} de escudo
st.echo|{a} chance to fire a shot twice|шанс {a} выстрелить дважды|فرصة {a} لتكرار الطلقة|{a} de probabilidad de disparo doble
st.refund|{a} chance that a hit gives the bullet back|шанс {a} вернуть пулю при попадании|فرصة {a} لاستعادة الرصاصة عند الإصابة|{a} de probabilidad de recuperar la bala al acertar
st.opener|{p} damage to enemies at full health|{p} к урону по врагам с полным здоровьем|الضرر على خصم كامل الصحة {p}|{p} de daño a rivales con toda la vida
st.lowAmmo|up to {p} damage as the magazine runs out|до {p} к урону, когда магазин почти пуст|ضرر يصل إلى {p} كلما قلّ الرصاص|hasta {p} de daño al vaciarse el cargador
st.swapDmg|{p} damage for 3 s after switching weapons|{p} к урону на 3 с после смены оружия|الضرر لمدة 3 ثوانٍ بعد تبديل السلاح {p}|{p} de daño 3 s tras cambiar de arma
st.kbRes.less|{a} less knockback on you|тебя отбрасывает слабее на {a}|تُدفع أقل بنسبة {a}|te empujan un {a} menos
st.kbRes.more|{a} more knockback on you|тебя отбрасывает сильнее на {a}|تُدفع أكثر بنسبة {a}|te empujan un {a} más
st.calmFast|heal back to full {v} s sooner|полное лечение начнётся раньше на {v} с|يبدأ الشفاء الكامل أبكر بمقدار {v} ث|la curación completa llega {v} s antes
st.airRate|{p} fire rate in the air|{p} к скорострельности в воздухе|سرعة الإطلاق في الهواء {p}|{p} de cadencia en el aire

note.depleted-uranium|Slightly glowy. Probably fine.|Слегка светится. Наверное, всё в порядке.|يتوهج قليلًا. لا بأس على الأرجح.|Brilla un poco. Seguro que no pasa nada.
note.bullet-of-truth|No lies.|Чистая правда.|بلا أكاذيب.|Sin mentiras.
note.angry-gun|It is upset.|Оно не в духе.|إنه منزعج.|Está enfadada.
note.caffeinated-trigger|The gun is jittery.|Оружие слегка трясёт.|السلاح متوتر من القهوة.|El arma está nerviosa.
note.planet-rounds|Bullets are ENORMOUS.|Пули ОГРОМНЫЕ.|الرصاص هائل الحجم.|Las balas son ENORMES.
note.bottomless-clip|What is reloading?|Что такое перезарядка?|ما هو التلقيم أصلًا؟|¿Qué es recargar?
note.blockbuster-mode|EVERYTHING EXPLODES.|ВЗРЫВАЕТСЯ ВСЁ.|كل شيء ينفجر.|TODO EXPLOTA.
note.parachute-pants|Very fashionable.|Очень модно.|أنيق للغاية.|Muy a la moda.
note.recoil-surfing|Shoot down to fly.|Стреляй вниз, чтобы взлететь.|أطلق نحو الأسفل لتطير.|Dispara hacia abajo para volar.
note.leaf-blower|Push them off the roof!|Сдувай их с крыши!|ادفعهم عن السطح!|¡Échalos de la azotea!
note.yeet-rounds|Bye bye.|Пока-пока.|وداعًا.|Adiós, adiós.
note.rainbow-rounds|Fabulous.|Восхитительно.|رائع.|Fabuloso.
note.chaos-engine|Yes to everything.|Всё и сразу.|كل شيء دفعة واحدة.|Sí a todo.
note.freezer-burn|Confusing.|Тут легко запутаться.|أمر محيّر.|Qué lío.
note.spare-shells|Also some lint.|И немного пуха из кармана.|مع بعض الوبر من الجيب.|Y algo de pelusa.
note.pocket-knife|F or the knife button draws it, click to swing.|F или кнопка с ножом достаёт его, щелчок — удар.|زر F أو زر السكين يخرجه، وانقر للضرب.|F o el botón del cuchillo lo saca; clic para golpear.
note.butcher-cleaver|CLEAVER: heavy chops.|ТЕСАК: тяжёлые удары.|ساطور: ضربات ثقيلة.|CUCHILLA: golpes pesados.
note.machete|MACHETE: wider swing.|МАЧЕТЕ: широкий взмах.|منجل طويل: ضربة أوسع.|MACHETE: golpe más amplio.
note.katana|KATANA: swings fire a slash wave.|КАТАНА: взмах выпускает волну.|كاتانا: كل ضربة تطلق موجة.|KATANA: cada golpe lanza una onda.
note.chainsaw-blade|CHAINSAW: each hit chews twice more.|БЕНЗОПИЛА: каждый удар цепляет ещё дважды.|منشار آلي: كل ضربة تصيب مرتين إضافيتين.|MOTOSIERRA: cada golpe muerde dos veces más.
note.executioner-axe|AXE: ground shockwave.|СЕКИРА: ударная волна по земле.|فأس: موجة صادمة على الأرض.|HACHA: onda de choque en el suelo.
note.dragon-fang|DRAGON FANG: swings fire a burning wave.|КЛЫК ДРАКОНА: взмах выпускает огненную волну.|ناب التنين: كل ضربة تطلق موجة نارية.|COLMILLO DE DRAGÓN: cada golpe lanza una onda ardiente.
note.plasma-blade|PLASMA BLADE: fast wave that goes through enemies.|ПЛАЗМЕННЫЙ КЛИНОК: быстрая волна проходит сквозь врагов.|نصل البلازما: موجة سريعة تخترق الخصوم.|HOJA DE PLASMA: onda veloz que atraviesa rivales.
note.samurai-soul|KATANA: swings fire a slash wave.|КАТАНА: взмах выпускает волну.|كاتانا: كل ضربة تطلق موجة.|KATANA: cada golpe lanza una onda.
note.thousand-cuts|Swings fire 5 ghost waves.|Взмах выпускает 5 призрачных волн.|كل ضربة تطلق 5 موجات شبحية.|Cada golpe lanza 5 ondas fantasma.
note.twin-fang|Every hit lands twice, swings are 20% faster.|Каждый удар попадает дважды, взмахи быстрее на 20%.|كل ضربة تصيب مرتين، والضربات أسرع بنسبة 20%.|Cada golpe acierta dos veces y va un 20 % más rápido.
note.blood-reaver|Knife hits heal you 40% of the damage.|Удар ножом лечит на 40% урона.|ضربة السكين تعيد لك 40% من الضرر.|El cuchillo te cura el 40 % del daño.
note.gale-saber|Swings fire a wind wave that blasts enemies away and up.|Взмах выпускает вихрь, который уносит врагов прочь и вверх.|كل ضربة تطلق ريحًا تقذف الخصوم بعيدًا وعاليًا.|Cada golpe lanza un viento que manda a los rivales lejos y arriba.
note.titan-greatsword|Huge reach, wide heavy swings: +40% knife damage, but slower.|Огромная длина, широкие тяжёлые удары: +40% к урону ножа, но медленнее.|مدى كبير وضربات ثقيلة واسعة: ضرر أكثر بنسبة 40% لكن أبطأ.|Gran alcance y golpes amplios: 40 % más de daño, pero más lento.
note.moon-glaive|Throws a spinning glaive that flies out and comes back.|Бросает вращающуюся глефу, она улетает и возвращается.|يرمي نصلًا دوّارًا ينطلق ثم يعود.|Lanza una guja giratoria que va y vuelve.
note.sunforged-blade|Every hit explodes with fire.|Каждый удар — огненный взрыв.|كل ضربة تنفجر نارًا.|Cada golpe explota en llamas.
note.shadow-kunai|Hits teleport you behind the enemy.|Удар переносит тебя за спину врага.|الضربة تنقلك خلف الخصم.|Cada golpe te lleva detrás del rival.
note.crystal-edge|Hits shatter into 6 crystal shards that hit others.|Удар рассыпается на 6 кристальных осколков, они задевают других.|تتناثر الضربة إلى 6 شظايا بلورية تصيب الآخرين.|Cada golpe suelta 6 cristales que dan a otros.
note.thunder-hammer|Every hit calls lightning from the sky.|Каждый удар вызывает молнию с неба.|كل ضربة تستدعي برقًا من السماء.|Cada golpe llama un rayo del cielo.
note.flash-step|Each swing dashes you forward at blinding speed through everything in your path.|Каждый взмах бросает тебя вперёд с ослепительной скоростью сквозь всё на пути.|كل ضربة تدفعك للأمام بسرعة خاطفة عبر كل ما في طريقك.|Cada golpe te lanza hacia delante a toda velocidad a través de todo.
note.sawed-off|Huge damage up close, 2 shells, quick reload.|Огромный урон вблизи, 2 патрона, быстрая перезарядка.|ضرر هائل عن قرب، خرطوشتان، تلقيم سريع.|Daño enorme de cerca, 2 cartuchos y recarga rápida.
note.over-under|Two quick blasts, the kick throws you backwards.|Два быстрых выстрела, отдача отбрасывает тебя назад.|طلقتان سريعتان، والارتداد يدفعك إلى الخلف.|Dos disparos rápidos; el retroceso te lanza hacia atrás.
note.street-sweeper|Fully automatic with a drum of 14 shells.|Стреляет очередями, барабан на 14 патронов.|آلي بالكامل مع أسطوانة من 14 خرطوشة.|Automática, con tambor de 14 cartuchos.
note.slug-cannon|One huge slug, accurate at long range.|Одна огромная пуля, точная и вдали.|طلقة واحدة ضخمة دقيقة من بعيد.|Una bala enorme, precisa a distancia.
note.frostbiter|Freezing pellets slow enemies.|Ледяная дробь замедляет врагов.|خردق متجمد يبطئ الخصوم.|Perdigones helados que ralentizan.
note.dragon-s-roar|A cone of fire that keeps burning.|Конус огня, который продолжает гореть.|مخروط من نار تستمر في الاشتعال.|Un cono de fuego que sigue ardiendo.
note.pinball-blaster|Pellets bounce 3 times.|Дробь отскакивает 3 раза.|يرتد الخردق 3 مرات.|Los perdigones rebotan 3 veces.
note.stormbreaker|Every blast chains lightning to 3 more enemies.|Молния от выстрела перескакивает ещё на 3 врагов.|ينتقل برق كل طلقة إلى 3 خصوم آخرين.|El rayo de cada disparo salta a 3 rivales más.
note.flak-cannon|Shells explode on impact and at the end of their range.|Снаряды взрываются при попадании и в конце полёта.|تنفجر القذائف عند الإصابة وفي نهاية مداها.|Los cartuchos explotan al impactar y al final de su alcance.
note.void-mauler|Homing pellets that drag enemies toward you.|Самонаводящаяся дробь притягивает врагов к тебе.|خردق متتبع يجذب الخصوم نحوك.|Perdigones teledirigidos que atraen a los rivales.
note.judgement-day|Four barrels, 20 pellets, nobody left standing.|Четыре ствола, 20 дробин, никто не устоит.|أربع مواسير و20 خردقة، ولا أحد يصمد.|Cuatro cañones, 20 perdigones y nadie en pie.
note.longwatch|Bolt action, brutal headshots.|Продольный затвор, мощные попадания в голову.|مزلاج يدوي وإصابات رأس قوية.|De cerrojo, con tiros a la cabeza demoledores.
note.rapid-marksman|Semi-automatic, 14 rounds.|Полуавтомат, 14 патронов.|نصف آلية، 14 رصاصة.|Semiautomático, 14 balas.
note.silent-crossbow|Silent: bots do not hear it.|Бесшумный: боты его не слышат.|صامت: لا تسمعه الروبوتات.|Silenciosa: los bots no la oyen.
note.cryo-lance|Hits freeze enemies almost solid.|Попадание почти полностью замораживает врага.|الإصابة تجمّد الخصم تقريبًا.|Los impactos casi congelan al rival.
note.phoenix-rifle|Hits set enemies ablaze.|Попадание поджигает врага.|الإصابة تشعل الخصم.|Los impactos prenden fuego.
note.trickshot-rifle|Bounces 5 times, +40% damage per bounce.|5 отскоков, +40% к урону за каждый.|يرتد 5 مرات، وكل ارتداد يزيد الضرر 40%.|Rebota 5 veces, +40 % de daño por rebote.
note.tesla-longbow|Lightning jumps to 5 more enemies.|Молния перескакивает ещё на 5 врагов.|ينتقل البرق إلى 5 خصوم آخرين.|El rayo salta a 5 rivales más.
note.fifty-caliber|Enormous damage and knockback, goes through 2 enemies.|Огромный урон и отброс, пробивает 2 врагов.|ضرر ودفع هائلان، ويخترق خصمين.|Daño y empuje enormes; atraviesa a 2 rivales.
note.seeker-rifle|Bullets chase their target.|Пули гонятся за целью.|يطارد الرصاص هدفه.|Las balas persiguen a su blanco.
note.wraith-rifle|Shoots straight through walls.|Стреляет прямо сквозь стены.|تطلق عبر الجدران مباشرة.|Dispara a través de las paredes.
note.siegebreaker|Every hit is a big explosion.|Каждое попадание — большой взрыв.|كل إصابة انفجار كبير.|Cada impacto es una gran explosión.
note.railspike|Almost instant, goes through everyone in line.|Почти мгновенно, пробивает всех на линии.|شبه فورية وتخترق كل من في الخط.|Casi instantáneo; atraviesa a todos en línea.
note.starpiercer|Shots burst into 6 shards on hit.|При попадании разлетается на 6 осколков.|تتناثر الطلقة عند الإصابة إلى 6 شظايا.|Al impactar estalla en 6 fragmentos.
note.birdshot|For birds. Big ones.|Для птиц. Для крупных.|للطيور. الكبيرة منها.|Para pájaros. De los grandes.
note.door-knocker|Knock knock.|Тук-тук.|طق طق.|Toc, toc.
note.porch-defender|Get off my roof.|Кыш с моей крыши.|انزل عن سطحي.|Fuera de mi azotea.
note.close-talker|Personal space is overrated.|Личное пространство переоценено.|المساحة الشخصية مبالغ فيها.|El espacio personal está sobrevalorado.
note.barn-door|You cannot miss it.|Не промахнёшься.|لا يمكنك أن تخطئه.|Imposible fallar.
note.quarter-shells|Loaded with loose change.|Заряжено мелочью.|محشوة بالفكة.|Cargados con calderilla.
note.angry-goose|HONK.|ГА-ГА-ГА.|كواك!|¡CUAC!
note.bulletproof-barkeep|Last call.|Закрываемся.|آخر طلب.|Vamos a cerrar.
note.overloaded-shells|Do not try this at home.|Не повторяйте это дома.|لا تجرّب هذا في المنزل.|No lo intentes en casa.
note.sniper-shotgun|Best of both worlds.|Лучшее из двух миров.|الأفضل من العالمين.|Lo mejor de ambos mundos.
note.hell-s-doorbell|Ding dong.|Динь-дон.|دينغ دونغ.|Ding, dong.
note.no-scope|Montage not included.|Нарезка моментов в комплект не входит.|مقطع اللقطات غير مشمول.|El vídeo épico no viene incluido.
note.kebab|With extra sauce.|И побольше соуса.|مع صلصة إضافية.|Con extra de salsa.
note.two-birds|One stone.|Одним выстрелом.|بحجر واحد.|De un tiro.
note.gatling-sniper|Who approved this?|Кто это разрешил?|من وافق على هذا؟|¿Quién aprobó esto?
note.gravity-rifle|Come here.|Иди-ка сюда.|تعال إلى هنا.|Ven aquí.
note.combo-meter|Keep it going.|Не останавливайся.|واصل.|Sigue así.
note.billiard-chalk|Corner pocket.|В угловую лузу.|في جيب الزاوية.|A la tronera.
note.recycling-bin|Reduce, reuse, reload.|Сортируй, используй, заряжай.|قلّل، أعد الاستخدام، لقّم.|Reduce, reutiliza, recarga.
note.banana|Potassium!|Калий!|بوتاسيوم!|¡Potasio!
note.tin-bucket|Fits like a helmet.|Сидит как шлем.|يناسب الرأس كخوذة.|Queda como un casco.
note.crayon-box|64 colours.|64 цвета.|64 لونًا.|64 colores.
note.swiss-army-tool|Something for everyone.|Каждому найдётся что-нибудь.|شيء لكل شخص.|Algo para cada cual.
note.rhythm-game|Perfect! Perfect! Good.|Идеально! Идеально! Хорошо.|ممتاز! ممتاز! جيد.|¡Perfecto! ¡Perfecto! Bien.
note.deja-vu|Deja vu.|Где-то это уже было.|رأيت هذا من قبل.|Esto ya lo he visto.
note.tax-collector|He always comes back.|Он всегда возвращается.|يعود دائمًا.|Siempre vuelve.
note.garden-gnome|Do not blink.|Не моргай.|لا ترمش.|No parpadees.
note.whoopee-cushion|Classy.|Очень изысканно.|راقٍ جدًا.|Qué elegancia.
note.frying-pan|Bonk.|Бум-м.|بونك.|¡Bonk!
note.magic-eight-ball|Outlook good.|Всё указывает на «да».|التوقعات جيدة.|Todo apunta a que sí.
note.pet-rock|Loyal.|Верный друг.|مخلص.|Es muy leal.
note.meat-hook|Stay.|Не уходи.|ابقَ هنا.|Quieto ahí.
note.headbutt|Not recommended.|Не рекомендуется.|غير مستحسن.|No recomendado.
note.immovable-object|Meets no force it dislikes.|Ни одна сила ему не страшна.|لا قوة تزعجه.|Ninguna fuerza le molesta.
note.xerox|Out of paper.|Закончилась бумага.|نفد الورق.|Sin papel.
note.wobbly-master|Wobbly but effective.|Шатко, но действенно.|متمايل لكنه فعّال.|Tambaleante pero eficaz.
note.matryoshka|There is always a smaller one.|Внутри всегда есть ещё одна.|هناك دائمًا واحدة أصغر.|Siempre hay otra más pequeña.
note.tungsten-cube|It is so heavy.|Он такой тяжёлый.|إنه ثقيل جدًا.|Pesa muchísimo.
note.dentist-appointment|Open wide.|Откройте рот пошире.|افتح فمك جيدًا.|Abra bien la boca.
note.too-much-coffee|Decaf is for quitters.|Без кофеина — не считается.|بلا كافيين لا يُحسب.|El descafeinado no cuenta.
note.hell-s-kitchen|It is RAW!|Оно СЫРОЕ!|إنه نيء!|¡Está CRUDO!
note.money-printer|Brrrr.|Бр-р-р.|برررر.|Brrrr.
note.janus|Looks both ways.|Смотрит в обе стороны.|ينظر في الاتجاهين.|Mira a ambos lados.
note.puppet-master|Dance.|Танцуй.|ارقص.|Baila.
note.laser-pointer-of-doom|The cat will love it.|Кот будет в восторге.|ستحبه القطة.|Al gato le encantará.
note.all-in|Push the chips forward.|Ставлю всё на этот выстрел.|كل شيء على هذه الطلقة.|Todo a este disparo.
note.ouroboros|It feeds itself.|Питает сам себя.|يغذّي نفسه.|Se alimenta de sí mismo.
note.black-friday|Everyone, one door.|Все в одну дверь.|الجميع نحو باب واحد.|Todos por una sola puerta.
note.eternal-magazine|Reload? Never heard of it.|Перезарядка? Не слышали.|تلقيم؟ لم أسمع به.|¿Recargar? Ni idea.
`;

export const LANGS = ['en', 'ru', 'ar', 'es'];
// { en: { key: text }, ru: {...}, ar: {...}, es: {...} }
export const DICT = { en: {}, ru: {}, ar: {}, es: {} };
for (const line of LINES.split('\n')) {
  if (!line.trim()) continue;
  const c = line.split('|');
  if (c.length !== 5) throw new Error('lang/text.js: four translations needed: ' + line.slice(0, 80));
  if (c[0] in DICT.en) throw new Error('lang/text.js: key twice: ' + c[0]);
  LANGS.forEach((l, i) => { DICT[l][c[0]] = c[i + 1]; });
}
