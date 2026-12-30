// scripts/vocab-lexicon.mjs
// Curated real English vocabulary lexicon for YarnOrb (no serial-number duplicates).
// Each line format: WORD|中文|emoji|PHONICS-SPLIT|category|example sentence (optional)
// Categories match index.html: jobs, animals, food, transport, school, clothes, home, sports, body, weather, places

export const EASY_RAW = `
DOCTOR|醫生|👨‍⚕️|DOC-TOR|jobs|The doctor helps sick people in the hospital.
TEACHER|老師|👩‍🏫|TEA-CHER|jobs|Our teacher reads a story to the class.
NURSE|護士|🩺|NUR-SE|jobs|The nurse checks my temperature carefully.
CHEF|廚師|👨‍🍳|CH-EF|jobs|The chef cooks fresh soup in the kitchen.
BAKER|麵包師|🥖|BA-KER|jobs|The baker makes warm bread every morning.
DRIVER|司機|🚌|DRI-VER|jobs|The bus driver waves at the children.
FARMER|農夫|🌾|FAR-MER|jobs|The farmer feeds the chickens at sunrise.
VET|獸醫|🐾|V-ET|jobs|The vet helps our little cat feel better.
SINGER|歌手|🎤|SIN-GER|jobs|The singer sings a happy song on stage.
DANCER|舞者|💃|DAN-CER|jobs|The dancer spins around with a big smile.
PAINTER|畫家|🎨|PAIN-TER|jobs|The painter mixes yellow and blue paint.
CLEANER|清潔工|🧹|CLEA-NER|jobs|The cleaner keeps our classroom neat and tidy.
WORKER|工人|👷|WOR-KER|jobs|The worker wears a bright yellow helmet.
GUARD|保安員|🛡️|GU-ARD|jobs|The guard smiles at us near the school gate.
HELPER|幫手|🤝|HEL-PER|jobs|My little sister is a kind helper at home.
ACTOR|演員|🎭|AC-TOR|jobs|The actor wears a funny hat in the play.
PLAYER|球員|⚽|PLA-YER|jobs|The football player kicks the ball fast.
SWIMMER|泳手|🏊|SWIM-MER|jobs|The swimmer splashes into the cool pool.
RUNNER|跑手|🏃|RUN-NER|jobs|The runner finishes the race with joy.
READER|小讀者|📖|REA-DER|jobs|Ben is a quiet reader in the library.
WRITER|作家|✍️|WRI-TER|jobs|The writer tells stories about cute bears.
COP|警察|👮|C-OP|jobs|The friendly cop helps us cross the road.
KING|國王|👑|K-ING|jobs|The kind king lives in a stone castle.
QUEEN|王后|👸|QU-EEN|jobs|The queen wears a golden crown today.
CLOWN|小丑|🤡|CL-OWN|jobs|The clown makes everyone laugh loudly.
COACH|教練|📣|CO-ACH|jobs|Our coach blows the whistle before the game.
CLERK|店員|🛍️|CL-ERK|jobs|The clerk puts the apples in a paper bag.
TUTOR|導師|📚|TU-TOR|jobs|My tutor helps me read new English words.
FISHER|漁夫|🎣|FI-SHER|jobs|The fisher sits quietly beside the lake.
FLORIST|花匠|💐|FLO-RIST|jobs|The florist ties a red ribbon on the flowers.
BARBER|理髮師|✂️|BAR-BER|jobs|The barber trims my hair neatly.
TAILOR|裁縫|🧵|TAI-LOR|jobs|The tailor sews a button on my coat.
PILOT|機師|✈️|PI-LOT|jobs|The pilot flies the plane high in the sky.
SAILOR|水手|⚓|SAI-LOR|jobs|The sailor waves from the blue boat.
POSTMAN|郵差|📬|POST-MAN|jobs|The postman brings letters to our door.
MAID|家傭|🧺|M-AID|jobs|The helper folds the warm towels neatly.
ARTIST|藝術家|🖌️|AR-TIST|jobs|The artist paints a rainbow on thick paper.
BUILDER|建築工人|🧱|BUIL-DER|jobs|The builder stacks bricks to make a wall.
HUNTER|獵人|🏹|HUN-TER|jobs|The hunter walks slowly in the forest story.
SCOUT|童軍|🏕️|SC-OUT|jobs|The scout ties a neat knot with soft rope.
MONK|僧人|🙏|M-ONK|jobs|The monk rings the quiet temple bell.
JUDGE|法官|⚖️|JU-DGE|jobs|The judge listens closely to both sides.
HOST|主持|🎙️|H-OST|jobs|The host welcomes guests to the party.
GUIDE|導遊|🧭|GU-IDE|jobs|The guide shows us around the sunny park.
MAYOR|市長|🏛️|MA-YOR|jobs|The mayor opens the new playground today.
CAT|貓|🐱|C-AT|animals|The soft cat sleeps on the warm sofa.
DOG|狗|🐶|D-OG|animals|The happy dog wags its fluffy tail.
BIRD|小鳥|🐦|B-IRD|animals|A little bird sings outside my window.
FISH|魚|🐟|F-ISH|animals|The orange fish swims round the bowl.
DUCK|鴨子|🦆|D-UCK|animals|The yellow duck swims in the pond.
FROG|青蛙|🐸|FR-OG|animals|The green frog jumps onto a big leaf.
BEAR|熊|🐻|B-EAR|animals|The brown bear loves sweet honey jars.
LION|獅子|🦁|LI-ON|animals|The lion roars loudly under the tree.
TIGER|老虎|🐯|TI-GER|animals|The tiger has bright orange and black stripes.
ZEBRA|斑馬|🦓|ZE-BRA|animals|The zebra runs across the green grass.
MONKEY|猴子|🐵|MON-KEY|animals|The monkey climbs the tall banana tree.
RABBIT|兔子|🐰|RAB-BIT|animals|The white rabbit eats a crunchy carrot.
HORSE|馬|🐴|HOR-SE|animals|The strong horse gallops on the field.
SHEEP|綿羊|🐑|SH-EEP|animals|The fluffy sheep gives us warm wool.
GOAT|山羊|🐐|G-OAT|animals|The goat jumps onto the small rock.
COW|乳牛|🐮|C-OW|animals|The cow eats fresh grass on the farm.
PIG|小豬|🐷|P-IG|animals|The pink pig rolls in the soft mud.
HEN|母雞|🐔|H-EN|animals|The brown hen lays an egg every day.
CHICK|小雞|🐥|CH-ICK|animals|The tiny chick follows its mother closely.
MOUSE|老鼠|🐭|MOU-SE|animals|The small mouse hides behind the box.
PANDA|熊貓|🐼|PAN-DA|animals|The cute panda munches green bamboo.
KOALA|樹熊|🐨|KO-A-LA|animals|The koala naps high in the gum tree.
FOX|狐狸|🦊|F-OX|animals|The red fox hides under the bush.
WOLF|狼|🐺|W-OLF|animals|The grey wolf howls at the bright moon.
DEER|鹿|🦌|D-EER|animals|The gentle deer drinks from the river.
SEAL|海豹|🦭|S-EAL|animals|The seal claps its flippers happily.
WHALE|鯨魚|🐳|WH-ALE|animals|The giant whale blows water in the sea.
SHARK|鯊魚|🦈|SH-ARK|animals|The shark glides quietly through the waves.
CRAB|螃蟹|🦀|CR-AB|animals|The red crab walks sideways on the sand.
ANT|螞蟻|🐜|A-NT|animals|The tiny ant carries a sweet crumb.
BEE|蜜蜂|🐝|B-EE|animals|The busy bee visits the yellow flower.
SNAIL|蝸牛|🐌|SN-AIL|animals|The snail moves slowly after the rain.
WORM|小蟲|🪱|W-ORM|animals|The pink worm wiggles in the soft soil.
BAT|蝙蝠|🦇|B-AT|animals|The bat flies out when night begins.
OWL|貓頭鷹|🦉|O-WL|animals|The wise owl blinks in the tall oak tree.
CROW|烏鴉|🐦‍⬛|CR-OW|animals|The black crow sits on the wooden fence.
SWAN|天鵝|🦢|SW-AN|animals|The white swan floats on the calm lake.
LAMB|小羊|🐑|L-AMB|animals|The little lamb stays beside its mother.
PONY|小馬|🐴|PO-NY|animals|The brown pony trots around the ring.
PUPPY|小狗|🐶|PUP-PY|animals|The playful puppy chases a red ball.
KITTY|小貓|🐱|KIT-TY|animals|The sleepy kitty curls up in the basket.
CAMEL|駱駝|🐫|CA-MEL|animals|The camel walks slowly across the sand.
HIPPO|河馬|🦛|HIP-PO|animals|The big hippo rests in the cool water.
RHINO|犀牛|🦏|RHI-NO|animals|The rhino stands calmly in the sun.
SNAKE|蛇|🐍|SN-AKE|animals|The green snake slides through the leaves.
TURTLE|烏龜|🐢|TUR-TLE|animals|The turtle swims gently in the tank.
OTTER|水獺|🦦|OT-TER|animals|The otter floats happily on its back.
SLOTH|樹懶|🦥|SL-OTH|animals|The sloth hangs slowly on the branch.
GECKO|壁虎|🦎|GEC-KO|animals|The gecko climbs up the garden wall.
ROBIN|知更鳥|🐦|RO-BIN|animals|The robin hops across the morning lawn.
APPLE|蘋果|🍎|AP-PLE|food|I eat a sweet red apple after lunch.
BANANA|香蕉|🍌|BA-NA-NA|food|The monkey loves a ripe yellow banana.
ORANGE|橙|🍊|OR-ANGE|food|This juicy orange tastes fresh and sweet.
PEAR|梨|🍐|P-EAR|food|Mum cuts a crisp pear into four pieces.
GRAPE|提子|🍇|GR-APE|food|Each purple grape is tiny and sweet.
MANGO|芒果|🥭|MAN-GO|food|Cold mango slices taste great in summer.
LEMON|檸檬|🍋|LE-MON|food|A sour lemon makes nice cold tea.
MELON|蜜瓜|🍈|ME-LON|food|We share a sweet melon after dinner.
PEACH|桃子|🍑|P-EACH|food|The soft peach smells sweet and fresh.
PLUM|布冧|🫐|PL-UM|food|I pack one round plum in my lunch box.
BERRY|莓果|🍓|BER-RY|food|She puts a red berry on the white cake.
KIWI|奇異果|🥝|KI-WI|food|Green kiwi slices look pretty on a plate.
BREAD|麵包|🍞|BR-EAD|food|Dad toasts warm bread with butter.
RICE|白飯|🍚|R-ICE|food|We eat steamed rice with fish and greens.
NOODLE|麵條|🍜|NOO-DLE|food|This bowl of noodle soup is nice and hot.
SOUP|湯|🍲|S-OUP|food|Grandma cooks sweet corn soup tonight.
EGG|雞蛋|🥚|E-GG|food|I have one boiled egg for breakfast.
MILK|牛奶|🥛|M-ILK|food|Cold milk keeps my bones strong and healthy.
WATER|水|💧|WA-TER|food|Please drink enough clean water every day.
JUICE|果汁|🧃|JUI-CE|food|We drink apple juice at the picnic.
TEA|茶|🍵|T-EA|food|Grandpa sips warm tea beside the window.
CAKE|蛋糕|🍰|C-AKE|food|The birthday cake has seven small candles.
PIE|批|🥧|P-IE|food|Mum bakes a warm apple pie on Sunday.
COOKIE|曲奇|🍪|COO-KIE|food|I share a chocolate cookie with my friend.
CANDY|糖果|🍬|CAN-DY|food|Do not eat too much sweet candy at night.
HONEY|蜜糖|🍯|HO-NEY|food|Bees make sweet honey inside the hive.
JAM|果醬|🍓|J-AM|food|I spread strawberry jam on my toast.
BUTTER|牛油|🧈|BUT-TER|food|Warm butter melts on the hot bun.
CHEESE|芝士|🧀|CH-EESE|food|The mouse loves yellow cheese blocks.
PIZZA|薄餅|🍕|PIZ-ZA|food|We eat hot cheese pizza on Friday night.
BURGER|漢堡|🍔|BUR-GER|food|Tom orders a tasty burger and salad.
SALAD|沙律|🥗|SA-LAD|food|Fresh salad keeps our body full of energy.
CORN|粟米|🌽|C-ORN|food|The yellow corn is sweet and crunchy.
BEAN|豆|🫘|B-EAN|food|My mum adds green beans to the pot.
PEA|青豆|🫛|P-EA|food|Each little pea rolls on my spoon.
CARROT|紅蘿蔔|🥕|CAR-ROT|food|The crunchy carrot is good for our eyes.
POTATO|薯仔|🥔|PO-TA-TO|food|Baked potato tastes yummy with herbs.
TOMATO|番茄|🍅|TO-MA-TO|food|The red tomato grows on a sunny vine.
ONION|洋蔥|🧅|O-NION|food|We slice an onion carefully for the soup.
BUN|餐包|🥐|B-UN|food|I buy a soft pineapple bun after school.
TOAST|多士|🍞|T-OAST|food|Golden toast crunches when I take a bite.
YOGURT|乳酪|🥣|YO-GURT|food|Fruit yogurt is my favourite afternoon snack.
MEAT|肉類|🥩|M-EAT|food|We cook meat and vegetables together.
PORK|豬肉|🍖|P-ORK|food|Mum makes tasty pork buns on Sunday.
BEEF|牛肉|🥩|B-EEF|food|The warm beef soup smells wonderful.
CHICKEN|雞肉|🍗|CHIC-KEN|food|We eat roasted chicken at the family meal.
SHRIMP|蝦|🦐|SHR-IMP|food|The pink shrimp cooks very quickly.
SALT|鹽|🧂|S-ALT|food|Add just a tiny pinch of salt to the soup.
SUGAR|糖|🍚|SU-GAR|food|Too much sugar is not good for our teeth.
CHIPS|薯片|🍟|CH-IPS|food|We share a small bag of crispy chips.
BUS|巴士|🚌|B-US|transport|We take the red bus to school every day.
CAR|汽車|🚗|C-AR|transport|Dad drives our blue car to the park.
TRAIN|火車|🚆|TR-AIN|transport|The fast train arrives on time today.
SHIP|大船|🚢|SH-IP|transport|The big ship sails across the blue sea.
BOAT|小船|⛵|B-OAT|transport|Our small boat floats gently on the lake.
PLANE|飛機|✈️|PL-ANE|transport|The white plane zooms above the clouds.
BIKE|單車|🚲|B-IKE|transport|I ride my yellow bike in the playground.
VAN|貨車|🚐|V-AN|transport|The white van delivers fresh bread boxes.
TAXI|的士|🚕|TAX-I|transport|We hail a red taxi on a rainy morning.
TRAM|電車|🚊|TR-AM|transport|The Hong Kong tram rings ding ding loudly.
FERRY|渡輪|⛴️|FER-RY|transport|The ferry glides smoothly across the harbour.
TRUCK|卡車|🚚|TR-UCK|transport|The big truck carries bricks to the site.
JEEP|吉普車|🚙|J-EEP|transport|The green jeep drives up the bumpy hill.
CART|手推車|🛒|C-ART|transport|We push the food cart down the aisle.
SLED|雪橇|🛷|SL-ED|transport|The wooden sled slides down the white hill.
RAFT|木筏|🛶|R-AFT|transport|The boys paddle their raft across the stream.
CANOE|獨木舟|🛶|CA-NOE|transport|Two campers row a yellow canoe together.
SUBWAY|地鐵|🚇|SUB-WAY|transport|The subway takes us downtown in minutes.
CAB|計程車|🚕|C-AB|transport|The yellow cab stops right at the corner.
JET|噴射機|🛩️|J-ET|transport|A silver jet leaves a white trail above.
YACHT|遊艇|🛥️|Y-ACHT|transport|The white yacht rests near the pier.
METRO|鐵路|🚇|ME-TRO|transport|Many people ride the metro to work daily.
SCOOTER|滑板車|🛴|SCOO-TER|transport|Mia rides her pink scooter on the path.
SKATE|滑板|🛹|SK-ATE|transport|He learns to balance on a wooden skate board.
WAGON|拉車|🛒|WA-GON|transport|Tom pulls a little wagon full of toys.
ROPE|纜索|🚡|R-OPE|transport|The cable car hangs from a strong steel rope.
WING|機翼|🪽|W-ING|transport|We see the plane wing from our window seat.
WHEEL|車輪|🛞|WH-EEL|transport|My toy car has four tiny round wheels.
TYRE|輪胎|🛞|TY-RE|transport|Dad pumps fresh air into the bike tyre.
SEAT|座位|💺|S-EAT|transport|Please fasten your belt in every car seat.
BELL|車鈴|🔔|B-ELL|transport|I ring my bike bell near the footpath.
HORN|喇叭|📯|H-ORN|transport|The bus horn beeps once to say watch out.
ROAD|馬路|🛣️|R-OAD|transport|Always look both ways before crossing the road.
LANE|車道|🛣️|L-ANE|transport|Cyclists ride safely in the bike lane.
PORT|港口|⚓|P-ORT|transport|Boats wait peacefully inside the sunny port.
PIER|碼頭|🌉|P-IER|transport|We watch the ferry arrive at the pier.
DECK|甲板|🚢|D-ECK|transport|We feel the sea breeze on the top deck.
SAIL|風帆|⛵|S-AIL|transport|The white sail catches the morning wind.
MAP|地圖|🗺️|M-AP|transport|Our map shows the shortest way to school.
STOP|車站|🚏|ST-OP|transport|Wait quietly in line at the bus stop.
GATE|登機門|🚪|G-ATE|transport|Our flight leaves from gate number five.
LINE|路線|🚊|L-INE|transport|Take the green line to reach the museum.
TRIP|旅程|🧳|TR-IP|transport|Our family enjoys a fun weekend trip.
RIDE|乘搭|🎢|R-IDE|transport|The tram ride feels breezy and slow.
FLAG|旗幟|🚩|FL-AG|transport|The red flag warns swimmers of big waves.
STEP|梯級|🪜|ST-EP|transport|Mind the step when you leave the train.
DOOR|車門|🚪|D-OOR|transport|Stand back safely before the door closes.
LAMP|車燈|💡|L-AMP|transport|The bike lamp shines brightly at dusk.
KEY|鑰匙|🔑|K-EY|transport|Dad keeps the car key in his pocket.
BOOK|書本|📚|B-OOK|school|I open my English book to page ten.
PEN|原子筆|🖊️|P-EN|school|She writes her name with a blue pen.
PENCIL|鉛筆|✏️|PEN-CIL|school|Sharpen your pencil before the test starts.
RULER|間尺|📏|RU-LER|school|Use a ruler to draw a straight line.
ERASER|擦膠|🧽|E-RA-SER|school|Borrow my soft eraser to fix that word.
BAG|書包|🎒|B-AG|school|My school bag feels light today.
DESK|書桌|🪑|D-ESK|school|Keep your pencils tidy on your desk.
CHAIR|椅子|🪑|CH-AIR|school|Push your chair in before leaving class.
BOARD|黑板|🧑‍🏫|BO-ARD|school|Look at the new words on the board.
CHALK|粉筆|🖍️|CH-ALK|school|The teacher draws a star with white chalk.
PAPER|紙張|📄|PA-PER|school|We fold coloured paper into tiny boats.
GLUE|膠水|🧴|GL-UE|school|Put a little glue on the back of the card.
TAPE|膠紙|🩹|T-APE|school|Use clear tape to fix the torn corner.
PAINT|顏料|🎨|P-AINT|school|We mix red and yellow paint for orange.
BRUSH|畫筆|🖌️|BR-USH|school|Wash your brush cleanly in the water cup.
MAPLE|楓葉|🍁|MA-PLE|school|We draw a bright maple leaf in art class.
BELL|鐘聲|🔔|B-ELL|school|The morning bell rings at eight o'clock.
CLASS|課堂|🏫|CL-ASS|school|Our English class starts with a cheerful song.
MATH|數學|➕|M-ATH|school|Math games help us count faster every day.
ART|美術|🎨|A-RT|school|We make yarn puppets during art lesson.
MUSIC|音樂|🎵|MU-SIC|school|Music lesson fills the room with joy.
SPORT|體育|🏃|SP-ORT|school|My favourite school sport is badminton.
TEST|測驗|📝|T-EST|school|I check every answer after the short test.
QUIZ|小測|❓|QU-IZ|school|We enjoy a fun spelling quiz on Friday.
STORY|故事|📖|STO-RY|school|Grandma tells a bedtime story about stars.
WORD|生字|🔤|W-ORD|school|I learn five new English words today.
PAGE|頁數|📃|P-AGE|school|Turn softly to the next page please.
NOTE|筆記|🗒️|N-OTE|school|Write a short note to remind yourself.
LIST|清單|📋|L-IST|school|Our teacher checks the reading book list.
MARK|分數|✅|M-ARK|school|Leo gets a bright gold star mark today.
TEAM|隊伍|🤝|T-EAM|school|Our reading team works well together.
CLUB|學會|🌟|CL-UB|school|I join the chess club every Thursday.
HALL|禮堂|🏛️|H-ALL|school|All pupils gather in the school hall.
YARD|操場|🌳|Y-ARD|school|We play tag happily in the school yard.
GYM|體育館|🏀|G-YM|school|We stretch together inside the bright gym.
LAB|實驗室|🔬|L-AB|school|Wear safety glasses in the science lab.
ROOM|課室|🚪|R-OOM|school|Our music room has a shiny piano.
CARD|卡片|🃏|C-ARD|school|We make a thank you card for Mum.
STAR|星星|⭐|ST-AR|school|The teacher sticks a gold star on my chart.
INK|墨水|🖋️|I-NK|school|The blue ink dries quickly on paper.
TRAY|托盤|🍽️|TR-AY|school|Put your art brushes back on the tray.
BIN|垃圾桶|🗑️|B-IN|school|Throw scrap paper into the blue bin.
CLIP|萬字夾|📎|CL-IP|school|Use a metal clip to hold the sheets.
FILE|文件夾|📁|F-ILE|school|Keep your worksheets inside the green file.
CRAYON|蠟筆|🖍️|CRA-YON|school|She picks a pink crayon to draw a flower.
MARKER|箱頭筆|🖊️|MAR-KER|school|Label the box clearly with a marker.
FOLDER|資料夾|📂|FOL-DER|school|My homework stays safe in this folder.
GLOSS|光澤|✨|GL-OSS|school|This shiny sticker has a nice smooth gloss.
STUDY|溫習|📖|STU-DY|school|I study happily for twenty minutes daily.
LEARN|學習|💡|LE-ARN|school|We learn something wonderful every day.
SHIRT|恤衫|👕|SH-IRT|clothes|He wears a crisp white shirt to school.
PANTS|長褲|👖|PA-NTS|clothes|My blue pants feel soft and comfy.
DRESS|連身裙|👗|DR-ESS|clothes|Amy wears a yellow dress to the party.
SKIRT|半身裙|👗|SK-IRT|clothes|Her green skirt spins when she dances.
COAT|外套|🧥|C-OAT|clothes|Put on your warm coat before going out.
HAT|帽子|👒|H-AT|clothes|A sun hat shades my face at the beach.
CAP|鴨舌帽|🧢|C-AP|clothes|Leo wears a red cap on sunny days.
SHOE|鞋|👟|SH-OE|clothes|Tie the lace on your left shoe tightly.
BOOT|長靴|👢|B-OOT|clothes|Rain boots keep my toes nice and dry.
SOCK|襪|🧦|S-OCK|clothes|I cannot find my other blue sock.
SCARF|頸巾|🧣|SC-ARF|clothes|This soft yarn scarf keeps my neck warm.
GLOVE|手套|🧤|GL-OVE|clothes|Wear a warm glove on each hand in winter.
BELT|皮帶|👖|B-ELT|clothes|His brown belt matches his school shoes.
TIE|領帶|👔|T-IE|clothes|Dad knots his striped tie before work.
VEST|背心|🦺|V-EST|clothes|A wool vest keeps me cosy on cool days.
JEANS|牛仔褲|👖|JE-ANS|clothes|Blue jeans are strong for outdoor play.
SHORT|短褲|🩳|SH-ORT|clothes|We wear light shorts on hot summer days.
GOWN|長袍|👗|G-OWN|clothes|She wears a pretty gown on stage.
ROBE|浴袍|🛁|R-OBE|clothes|I wrap up in a warm cotton robe.
SUIT|西裝|👔|S-UIT|clothes|Grandpa wears a neat grey suit today.
MASK|口罩|😷|M-ASK|clothes|A clean mask keeps everyone feeling safe.
RING|戒指|💍|R-ING|clothes|Mum wears a shiny silver ring today.
BOW|蝴蝶結|🎀|B-OW|clothes|A pink bow sits neatly on her hair clip.
PIN|襟針|📌|P-IN|clothes|She clips a star pin onto her bag.
ZIP|拉鍊|🤐|Z-IP|clothes|Pull the zip up slowly on your jacket.
CUFF|袖口|👕|C-UFF|clothes|Button your shirt cuff before dinner.
HOOD|連帽|🧥|H-OOD|clothes|Lift your hood when light rain starts.
SOLE|鞋底|👟|S-OLE|clothes|Clean the mud off your shoe sole first.
LACE|鞋帶|👟|L-ACE|clothes|Double-knot each lace before running.
HEM|衫腳|👗|H-EM|clothes|Mum sews a neat hem on my skirt.
WOOL|羊毛|🧶|W-OOL|clothes|This jumper is made of soft warm wool.
SILK|絲綢|🧣|S-ILK|clothes|The smooth silk ribbon shines softly.
COTTON|棉質|👕|COT-TON|clothes|Cool cotton shirts feel great in July.
SANDAL|涼鞋|🩴|SAN-DAL|clothes|I wear brown sandals near the beach.
JACKET|夾克|🧥|JAC-KET|clothes|Bring a light jacket for the windy bus.
JUMPER|毛衣|🧶|JUM-PER|clothes|My green jumper feels soft like a cloud.
APRON|圍裙|👨‍🍳|A-PRON|clothes|Wear an apron before painting with watercolours.
MITTEN|露指手套|🧤|MIT-TEN|clothes|Wool mittens keep my fingers super warm.
BEANIE|冷帽|🧢|BEA-NIE|clothes|He pulls on a cosy knitted beanie.
WATCH|手錶|⌚|WA-TCH|clothes|My yellow watch tells the time clearly.
CLASP|扣環|📿|CL-ASP|clothes|Close the clasp gently on your bracelet.
SLEEVE|衣袖|👕|SLEE-VE|clothes|Roll up your sleeve before washing hands.
COLLAR|衣領|👔|COL-LAR|clothes|Tidy your shirt collar for the photo.
POCKET|口袋|👖|POC-KET|clothes|Keep your bus card inside your pocket.
BUTTON|鈕扣|🔘|BUT-TON|clothes|Sew the loose button back on carefully.
BED|睡床|🛏️|B-ED|home|I make my bed every morning happily.
SOFA|沙發|🛋️|SO-FA|home|Our cat loves napping on the soft sofa.
TABLE|餐桌|🍽️|TA-BLE|home|Help set the table before dinner starts.
LAMP|檯燈|💡|L-AMP|home|Turn on the desk lamp while reading.
CLOCK|時鐘|⏰|CL-OCK|home|The round clock ticks gently on the wall.
CUP|水杯|☕|C-UP|home|Pour warm milk into your favourite cup.
MUG|馬克杯|☕|M-UG|home|Dad sips coffee from a big blue mug.
BOWL|碗|🥣|B-OWL|home|The soup bowl feels warm in my hands.
PLATE|碟子|🍽️|PL-ATE|home|Put the sandwich onto a clean plate.
SPOON|湯匙|🥄|SP-OON|home|Stir your honey tea with a small spoon.
FORK|餐叉|🍴|F-ORK|home|Use a fork to pick up the fruit pieces.
KNIFE|餐刀|🔪|KN-IFE|home|Ask an adult to use the sharp knife.
PAN|平底鍋|🍳|P-AN|home|Mum fries an egg in the hot pan.
POT|煮鍋|🍲|P-OT|home|The soup bubbles inside the silver pot.
OVEN|焗爐|🔥|O-VEN|home|Warm cookies bake inside the oven.
SINK|洗手盆|🚰|S-INK|home|Wash your hands with soap at the sink.
BATH|浴缸|🛁|B-ATH|home|A warm bath feels relaxing after sports.
SOAP|肥皂|🧼|S-OAP|home|Lather your hands with bubbly soap.
TOWEL|毛巾|🧻|TO-WEL|home|Dry your face with a clean fluffy towel.
COMB|梳子|🪮|C-OMB|home|Comb your hair neatly before school.
BRUSH|牙刷|🪥|BR-USH|home|Brush your teeth morning and night.
BROOM|掃帚|🧹|BR-OOM|home|Sweep the dry leaves with the broom.
MOP|地拖|🧽|M-OP|home|Wipe the wet kitchen floor with a mop.
BUCKET|水桶|🪣|BUC-KET|home|Fill the bucket with cool soapy water.
RUG|地毯|🧶|R-UG|home|The knitted rug feels soft under my feet.
MAT|地墊|🚪|M-AT|home|Wipe your shoes on the front door mat.
PILLOW|枕頭|🛏️|PIL-LOW|home|My fluffy pillow gives me sweet dreams.
SHEET|床單|🛏️|SH-EET|home|Mum puts a clean blue sheet on the bed.
QUILT|被子|🛌|QU-ILT|home|Snuggle under the warm quilt on cold nights.
FRAME|相架|🖼️|FR-AME|home|Our family photo sits in a wood frame.
SHELF|書架|📚|SH-ELF|home|Line your storybooks neatly on the shelf.
BOX|箱子|📦|B-OX|home|Store your yarn balls in this big box.
JAR|瓶子|🫙|J-AR|home|Keep crunchy biscuits inside a glass jar.
FAN|風扇|🪭|F-AN|home|The ceiling fan cools the room quickly.
TAP|水龍頭|🚰|T-AP|home|Turn off the tap while brushing teeth.
WALL|牆壁|🧱|W-ALL|home|We hang cheerful drawings on the wall.
FLOOR|地板|🏠|FL-OOR|home|Pick up the toys lying on the floor.
ROOF|屋頂|🏠|R-OOF|home|Raindrops patter gently on the roof.
WINDOW|窗戶|🪟|WIN-DOW|home|Open the window to let fresh air in.
MIRROR|鏡子|🪞|MIR-ROR|home|I smile at myself in the clean mirror.
BUCKET|膠桶|🪣|BUC-KET|home|Carry water carefully in the small bucket.
STOVE|煮食爐|🔥|ST-OVE|home|Stay safe and away from the hot stove.
BASKET|籃子|🧺|BAS-KET|home|Fold clean socks into the woven basket.
CURTAIN|窗簾|🪟|CUR-TAIN|home|Open the yellow curtain every morning.
KETTLE|水煲|🫖|KET-TLE|home|The kettle whistles when water boils.
RUN|跑步|🏃|R-UN|sports|We run joyfully across the soft grass.
JUMP|跳躍|🦘|J-UMP|sports|Jump high over the spinning rope!
SWIM|游泳|🏊|SW-IM|sports|I swim two laps in the warm pool.
KICK|踢球|⚽|K-ICK|sports|Kick the ball gently to your partner.
THROW|拋球|⚾|THR-OW|sports|Throw the soft ball straight to Ben.
CATCH|接球|🧤|CA-TCH|sports|Catch the frisbee with both hands!
CLIMB|攀爬|🧗|CL-IMB|sports|Climb carefully up the rope ladder.
HOP|單腳跳|🐇|H-OP|sports|Hop three times on your left foot.
SKIP|跳繩|🪢|SK-IP|sports|We skip together during recess break.
DIVE|跳水|🤿|D-IVE|sports|The diver jumps cleanly into the pool.
RACE|賽跑|🏁|R-ACE|sports|All runners cheer at the finish line.
GOAL|入球|🥅|G-OAL|sports|Leo scores a clever goal for our team.
BALL|皮球|⚽|B-ALL|sports|Bounce the orange ball on the court.
BAT|球拍|🏏|B-AT|sports|Hold the wooden bat with both hands.
NET|球網|🥅|N-ET|sports|Hit the shuttlecock high over the net.
HOOP|籃圈|🏀|H-OOP|sports|Toss the ball smoothly into the hoop.
GOLF|高爾夫|⛳|G-OLF|sports|Tap the tiny white golf ball gently.
JUDO|柔道|🥋|JU-DO|sports|We bow politely before judo practice.
YOGA|瑜伽|🧘|YO-GA|sports|Morning yoga stretches my whole body.
SKATE|溜冰|⛸️|SK-ATE|sports|She glides gracefully on the ice skate rink.
TENNIS|網球|🎾|TEN-NIS|sports|We play fun tennis rallies on Saturday.
SOCCER|足球|⚽|SOC-CER|sports|Our soccer match starts at four o'clock.
CHESS|象棋|♟️|CH-ESS|sports|Think ahead during a calm chess game.
DARTS|飛鏢|🎯|D-ARTS|sports|Aim carefully at the round darts target.
RUGBY|欖球|🏉|RUG-BY|sports|Pass the rugby ball backwards fast.
BOXING|拳擊|🥊|BOX-ING|sports|He practises footwork with red gloves.
ROWING|划艇|🚣|ROW-ING|sports|Rowing together makes the boat glide fast.
HIKING|遠足|🥾|HI-KING|sports|We love sunny hiking trails in autumn.
CYCLING|單車|🚴|CY-CLING|sports|Wear a helmet every time you go cycling.
SPRINT|短跑|💨|SPR-INT|sports|Sprint quickly to the orange cone!
RELAY|接力|🏃|RE-LAY|sports|Pass the baton safely in the relay race.
SCORE|得分|🏆|SC-ORE|sports|Our class cheered at the winning score.
MEDAL|獎牌|🏅|ME-DAL|sports|She won a shiny bronze medal today.
CUP|獎盃|🏆|C-UP|sports|Our school lifted the shiny sports cup.
WIN|勝出|🎉|W-IN|sports|Play fairly whether you win or lose.
PLAY|玩耍|🎈|PL-AY|sports|Come play hide and seek in the park.
PASS|傳球|🤝|P-ASS|sports|Pass the ball quickly to an open friend.
SHOOT|射門|🎯|SH-OOT|sports|Shoot cleanly towards the left corner!
HIT|擊球|🏓|H-IT|sports|Hit the table tennis ball lightly.
SPIN|旋轉|🌀|SP-IN|sports|The toy top spins smoothly on the mat.
STRETCH|伸展|🙆|STR-ETCH|sports|Stretch your legs gently after jogging.
BOWL|保齡球|🎳|B-OWL|sports|Roll the heavy ball to knock ten pins.
SURF|滑浪|🏄|S-URF|sports|Bright boards ride the summer surf.
WALK|步行|🚶|W-ALK|sports|We walk briskly around the green park.
JOG|慢跑|🏃|J-OG|sports|Dad likes to jog before sunrise daily.
DANCE|跳舞|💃|DAN-CE|sports|Clap your hands and dance to the beat!
CHEER|歡呼|📣|CH-EER|sports|Parents cheer warmly from the stands.
HEAD|頭部|🧑|H-EAD|body|Nod your head if you understand me.
HAIR|頭髮|💇|H-AIR|body|Brush your hair gently before school.
FACE|面孔|😊|F-ACE|body|Wash your sleepy face with cool water.
EYE|眼睛|👀|E-YE|body|Blink your eyes and rest from screens.
EAR|耳朵|👂|E-AR|body|Listen closely with both ears open.
NOSE|鼻子|👃|N-OSE|body|Smell the fresh roses with your nose.
MOUTH|嘴巴|👄|M-OUTH|body|Cover your mouth when you cough.
TOOTH|牙齒|🦷|T-OOTH|body|A loose tooth wiggles before falling out.
LIP|嘴唇|👄|L-IP|body|Smile with happy upturned lips today.
CHIN|下巴|🙂|CH-IN|body|Rest your chin gently on your hand.
CHEEK|臉頰|☺️|CH-EEK|body|Her cheeks glow pink after running.
NECK|頸部|🧣|N-ECK|body|Wrap the warm yarn around your neck.
ARM|手臂|💪|A-RM|body|Wave your right arm high to say hello.
HAND|手掌|✋|H-AND|body|Raise your hand before speaking in class.
FINGER|手指|👆|FIN-GER|body|Count to ten using every finger.
THUMB|拇指|👍|TH-UMB|body|Give your friend a cheerful thumbs up!
NAIL|指甲|💅|N-AIL|body|Trim your nails neatly every Sunday.
BACK|背部|🧍|B-ACK|body|Sit up with a straight strong back.
CHEST|胸膛|🫁|CH-EST|body|Take a deep breath into your chest.
LEG|腿部|🦵|L-EG|body|My legs feel strong after hiking.
KNEE|膝蓋|🦵|KN-EE|body|Wear knee pads when skating outdoors.
FOOT|腳掌|🦶|F-OOT|body|Tap your right foot to the music beat.
TOE|腳趾|🦶|T-OE|body|Wiggle all ten toes inside your socks.
HEEL|腳跟|🦶|H-EEL|body|Lift your heels gently when stretching.
SKIN|皮膚|✨|SK-IN|body|Wear sunblock to protect your skin.
BONE|骨頭|🦴|B-ONE|body|Milk helps build strong healthy bones.
HEART|心臟|❤️|HE-ART|body|My heart beats faster after sprinting.
BRAIN|大腦|🧠|BR-AIN|body|Good sleep keeps your brain sharp.
PALM|手心|🖐️|P-ALM|body|Hold the tiny button in your palm.
WRIST|手腕|⌚|WR-IST|body|Wear your watch around your left wrist.
ANKLE|腳踝|🦶|AN-KLE|body|Warm up your ankles before jogging.
ELBOW|手肘|💪|EL-BOW|body|Keep your elbows off the dinner table.
WAIST|腰部|👖|W-AIST|body|Tie the apron string around your waist.
TONGUE|舌頭|👅|TON-GUE|body|Your tongue helps you taste sweet fruit.
EYEBROW|眉毛|🤨|EYE-BROW|body|He lifts one eyebrow in surprise.
EYELASH|眼睫毛|👁️|EYE-LASH|body|Make a wish on a fallen eyelash.
FIST|拳頭|✊|F-IST|body|Open your fist and wave gently.
LAP|大腿面|🪑|L-AP|body|The kitten curls softly on my lap.
SHIN|小腿|🦵|SH-IN|body|Wear shin guards during soccer games.
RIB|肋骨|🦴|R-IB|body|Your ribs keep your heart safe inside.
JAW|下顎|😁|J-AW|body|Chew food slowly with your strong jaw.
HIP|臀部|💃|H-IP|body|Sway your hips during the fun dance.
CALF|小腿肚|🦵|C-ALF|body|Stretch each calf after running fast.
SUN|太陽|☀️|S-UN|weather|The golden sun warms the green meadow.
RAIN|雨水|🌧️|R-AIN|weather|Soft rain taps gently on the window.
CLOUD|雲朵|☁️|CL-OUD|weather|A fluffy white cloud floats above us.
WIND|微風|💨|W-IND|weather|Cool wind blows my paper kite high.
SNOW|白雪|❄️|SN-OW|weather|White snow covers the mountain peaks.
FOG|濃霧|🌫️|F-OG|weather|Thick fog hides the distant bridge.
STORM|暴風雨|⛈️|ST-ORM|weather|Stay safely indoors during a storm.
HEAT|炎熱|🥵|H-EAT|weather|Drink cold water in the summer heat.
COLD|寒冷|🥶|C-OLD|weather|Put on mittens on a cold morning.
WARM|溫暖|🌤️|W-ARM|weather|The morning sun feels soft and warm.
COOL|涼爽|🍃|C-OOL|weather|Autumn brings a crisp cool breeze.
WET|潮濕|💧|W-ET|weather|Carry an umbrella when streets are wet.
DRY|乾燥|🏜️|DR-Y|weather|Hang the wet towels in the dry air.
ICE|冰塊|🧊|I-CE|weather|Be careful not to slip on shiny ice.
MIST|薄霧|🌫️|M-IST|weather|Soft morning mist floats over the lake.
SKY|天空|🌤️|SK-Y|weather|The blue sky shines bright after rain.
STAR|星星|🌟|ST-AR|weather|Twinkling stars glow in the night sky.
MOON|月亮|🌙|M-OON|weather|The bright round moon smiles above us.
DROP|雨滴|💧|DR-OP|weather|One cool drop lands on my nose.
GALE|強風|🌬️|G-ALE|weather|The strong gale shakes the tall trees.
HAZE|煙霞|🌫️|H-AZE|weather|Light grey haze covers the hills today.
FROST|霜|🥶|FR-OST|weather|White frost sparkles on winter grass.
DEW|露水|💧|D-EW|weather|Morning dew shines on green leaves.
SUNNY|晴朗|☀️|SUN-NY|weather|Let us visit the beach on a sunny day.
RAINY|多雨|🌧️|RAI-NY|weather|Wear yellow rain boots on rainy days.
WINDY|大風|🍃|WIN-DY|weather|It is too windy for bubbles today.
CLOUDY|多雲|☁️|CLOU-DY|weather|The cloudy sky keeps the park cool.
SNOWY|下雪|❄️|SNO-WY|weather|Build a snowman on a snowy morning.
FOGGY|有霧|🌫️|FOG-GY|weather|Ships blow horns on foggy mornings.
BREEZE|微風|🍃|BREE-ZE|weather|A gentle breeze moves the curtains.
SHOWER|陣雨|🌦️|SHO-WER|weather|A short summer shower cools the road.
BRIGHT|明亮|✨|BRI-GHT|weather|Stars look bright away from city lights.
CLEAR|清晰|🌤️|CL-EAR|weather|We see the island clearly on clear days.
DARK|昏暗|🌑|D-ARK|weather|Dark clouds tell us rain is coming.
CHILLY|微冷|🧥|CHIL-LY|weather|Bring a sweater for the chilly evening.
HUMID|濕熱|💦|HU-MID|weather|Hong Kong feels very humid in May.
SPRING|春天|🌸|SPR-ING|weather|Pink flowers bloom all across spring.
SUMMER|夏天|🌻|SUM-MER|weather|We eat juicy watermelon in summer.
AUTUMN|秋天|🍁|AU-TUMN|weather|Dry leaves crunch beneath us in autumn.
WINTER|冬天|⛄|WIN-TER|weather|I wear my favourite scarf in winter.
PARK|公園|🌳|P-ARK|places|Children laugh and swing in the park.
ZOO|動物園|🦁|Z-OO|places|We saw pandas and giraffes at the zoo.
FARM|農場|🚜|F-ARM|places|Cows graze happily on the green farm.
SHOP|商店|🛍️|SH-OP|places|That small shop sells cute yarn buttons.
BANK|銀行|🏦|B-ANK|places|Mum visits the bank near the station.
POOL|泳池|🏊|P-OOL|places|Splash gently in the kids swimming pool.
BEACH|海灘|🏖️|BE-ACH|places|Build a tall sandcastle on the beach.
HILL|小山|⛰️|H-ILL|places|We hike slowly up the grassy hill.
LAKE|湖泊|🏞️|L-AKE|places|White ducks glide on the calm lake.
POND|池塘|🪷|P-OND|places|Green frogs jump across the lily pond.
CAVE|山洞|🕳️|C-AVE|places|Bats sleep peacefully inside the dark cave.
CITY|城市|🏙️|CI-TY|places|Bright lights glow across the city.
TOWN|小鎮|🏘️|T-OWN|places|Everyone waves hello in the quiet town.
CAFE|咖啡室|☕|CA-FE|places|Dad reads his book at the cosy cafe.
MALL|商場|🏬|M-ALL|places|We buy shoes inside the cool mall.
HOME|屋企|🏡|H-OME|places|There is no place warmer than home.
SCHOOL|學校|🏫|SC-HOOL|places|We meet our best friends at school.
MARKET|街市|🧺|MAR-KET|places|Mum picks fresh fruit at the market.
GARDEN|花園|🌷|GAR-DEN|places|Butterflies dance in our small garden.
STREET|街道|🛣️|STR-EET|places|Trees shade both sides of our street.
BRIDGE|橋樑|🌉|BRID-GE|places|Walk safely across the wooden bridge.
FOREST|森林|🌲|FOR-EST|places|Owls hoot softly inside the forest.
RIVER|河流|🌊|RI-VER|places|Clean river water flows to the sea.
ISLAND|島嶼|🏝️|IS-LAND|places|We take a ferry to the sunny island.
CASTLE|城堡|🏰|CAS-TLE|places|Flags fly above the old stone castle.
TEMPLE|廟宇|⛩️|TEM-PLE|places|Quiet bells chime at the hillside temple.
CHURCH|教堂|⛪|CHU-RCH|places|Soft music plays inside the church.
OFFICE|辦公室|🏢|OF-FICE|places|Dad works neatly in a tall office.
CLINIC|診所|🏥|CLI-NIC|places|The doctor smiles inside the clinic.
BAKERY|餅店|🥐|BA-KE-RY|places|Warm bread smells lovely at the bakery.
CINEMA|戲院|🎬|CI-NE-MA|places|We watch a funny cartoon at the cinema.
HALL|大廳|🏛️|H-ALL|places|Lanterns glow brightly in the hall.
PATH|小徑|🥾|P-ATH|places|Follow the stone path to the gate.
PORT|碼頭|⚓|P-ORT|places|Yellow cranes stand near the busy port.
PIER|渡口|⛴️|P-IER|places|The ferry horn sounds near the pier.
SAND|沙灘|🏜️|S-AND|places|Soft warm sand tickles my toes.
WOOD|樹林|🪵|W-OOD|places|Birds nest quietly inside the wood.
FIELD|草地|🌾|FI-ELD|places|We fly kites across the open field.
TRACK|跑道|🏟️|TR-ACK|places|Runners line up on the red track.
TOWER|高塔|🗼|TOW-ER|places|We see the whole harbour from the tower.
APPLEPIE|蘋果批|🥧|AP-PLE-PIE|food|Warm apple pie tastes lovely with milk.
MILKSHAKE|奶昔|🥤|MILK-SHAKE|food|We sip cool berry milkshake after play.
SUNFLOWER|向日葵|🌻|SUN-FLOW-ER|places|Tall sunflowers turn towards the morning sun.
PLAYROOM|遊戲室|🧸|PLAY-ROOM|home|Tidy every wooden block in the playroom.
BOOKMARK|書籤|🔖|BOOK-MARK|school|I knit a red wool bookmark for Dad.
RAINCOAT|雨衣|🧥|RAIN-COAT|clothes|My yellow raincoat shines on wet walks.
SNOWMAN|雪人|⛄|SNOW-MAN|weather|We add a carrot nose to our snowman.
CUPCAKE|杯子蛋糕|🧁|CUP-CAKE|food|She shares a sweet cupcake at recess.
TEDDY|啤啤熊|🧸|TED-DY|home|My soft teddy sits beside my pillow.
YARN|毛線|🧶|Y-ARN|school|We wrap rainbow yarn around each star.
KITE|風箏|🪁|K-ITE|sports|My paper kite dances in the breeze.
DRUM|小鼓|🥁|DR-UM|school|Tap the wooden drum to a steady beat.
GIFT|禮物|🎁|G-IFT|home|We wrap a thoughtful gift with ribbon.
ROSE|玫瑰花|🌹|R-OSE|places|A pink rose blooms beside our door.
NEST|鳥巢|🪺|N-EST|animals|Two blue eggs rest warmly in the nest.
`;

export const MEDIUM_RAW = `
FIREFIGHTER|消防員|🚒|FI-RE-FIGHT-ER|jobs|The brave firefighter puts out the blaze quickly.
POLICEMAN|警察|👮|PO-LICE-MAN|jobs|The policeman guides traffic outside the school.
POSTMAN|郵差|📬|POST-MAN|jobs|Our postman delivers parcels before noon.
ENGINEER|工程師|⚙️|EN-GI-NEER|jobs|The engineer checks the safety of the bridge.
MECHANIC|技工|🔧|ME-CHA-NIC|jobs|The mechanic fixes our car engine carefully.
DENTIST|牙醫|🦷|DEN-TIST|jobs|The dentist reminds us to brush twice daily.
LIBRARIAN|圖書館員|📚|LI-BRA-RI-AN|jobs|The librarian helps pupils find mystery books.
MAGICIAN|魔術師|🪄|MA-GI-CIAN|jobs|The magician pulls a white scarf from his hat.
MUSICIAN|音樂家|🎻|MU-SI-CIAN|jobs|The musician plays a gentle violin melody.
REPORTER|記者|🎙️|RE-POR-TER|jobs|The reporter interviews the winning swimmer.
DESIGNER|設計師|🧵|DE-SIG-NER|jobs|The designer sketches a colourful wool sweater.
DIRECTOR|導演|🎬|DI-REC-TOR|jobs|The director shouts action on the movie set.
CASHIER|收銀員|💳|CA-SHI-ER|jobs|The cashier counts the coins with a smile.
WAITER|侍應|🍽️|WAI-TER|jobs|The waiter brings two cups of lemon water.
PLUMBER|水電工|🚰|PLUM-BER|jobs|The plumber fixes the dripping kitchen tap.
ELECTRICIAN|電工|💡|E-LEC-TRI-CIAN|jobs|The electrician tests the bright hall lights.
CARPENTER|木匠|🪚|CAR-PEN-TER|jobs|The carpenter builds a sturdy wooden swing.
GARDENER|園丁|🌻|GAR-DE-NER|jobs|The gardener waters the roses every morning.
LIFEGUARD|救生員|🛟|LIFE-GUARD|jobs|The lifeguard watches swimmers near the pool.
MANAGER|經理|💼|MA-NA-GER|jobs|The manager greets customers warmly inside.
OFFICER|主任|👮|OF-FI-CER|jobs|The officer checks tickets at the station gate.
SOLDIER|士兵|🪖|SOL-DIER|jobs|The soldier stands proudly during the parade.
ASTRONAUT|太空人|🧑‍🚀|AS-TRO-NAUT|jobs|The astronaut floats smoothly inside the capsule.
INVENTOR|發明家|💡|IN-VEN-TOR|jobs|The inventor creates a solar toy lantern.
EXPLORER|探險家|🧭|EX-PLO-RER|jobs|The explorer carries a compass and map.
CONDUCTOR|車長|🎫|CON-DUC-TOR|jobs|The conductor punches every paper ticket.
PHOTOGRAPHER|攝影師|📷|PHO-TO-GRA-PHER|jobs|The photographer captures the rainbow cleanly.
SECRETARY|秘書|🗂️|SEC-RE-TA-RY|jobs|The secretary organises the weekly calendar.
BAKERIES|麵包師群|🥐|BA-KE-RIES|jobs|Several bakeries open before dawn nearby.
COURIER|速遞員|📦|COU-RI-ER|jobs|The courier drops the parcel safely indoors.
REFEREE|球證|📣|RE-FE-REE|jobs|The referee blows the whistle for a fair play.
CAPTAIN|船長|🚢|CAP-TAIN|jobs|The captain steers calmly through the waves.
AUTHOR|作者|📖|AU-THOR|jobs|Our favourite author visits school on Friday.
VETCLINIC|獸醫助理|🐾|VET-CLI-NIC|jobs|The helper cleans cages beside the animal doctor.
TRAINER|訓練員|🏋️|TRAI-NER|jobs|The trainer guides warm-up exercises daily.
SCHOLAR|學者|🎓|SCHO-LAR|jobs|The scholar reads old maps in the library.
MERCHANT|商人|🏪|MER-CHANT|jobs|The merchant packs tea leaves into wooden jars.
POTTER|陶藝師|🏺|POT-TER|jobs|The potter shapes a smooth clay bowl slowly.
WEAVER|織布工|🧶|WEA-VER|jobs|The weaver threads bright rainbow yarn neatly.
KNITTER|編織師|🧶|KNIT-TER|jobs|The knitter makes tiny wool hats for charity.
HOSTESS|女主持|🎤|HOS-TESS|jobs|The hostess guides visitors into the theatre.
STEWARD|空少|✈️|STEW-ARD|jobs|The steward offers warm blankets on the flight.
STEWARDESS|空姐|✈️|STEW-AR-DESS|jobs|The stewardess smiles while serving juice.
SURGEON|外科醫生|🩺|SUR-GEON|jobs|The surgeon washes both hands very carefully.
COACHMAN|馬車夫|🐎|COACH-MAN|jobs|The coachman steers the carriage in the tale.
CHEFHEAD|主廚|👨‍🍳|CHEF-HEAD|jobs|The head chef tastes the tomato sauce gently.
ELEPHANT|大象|🐘|EL-E-PHANT|animals|The elephant splashes cool water with its trunk.
GIRAFFE|長頸鹿|🦒|GI-RAFFE|animals|The giraffe reaches tall green leaves easily.
KANGAROO|袋鼠|🦘|KAN-GA-ROO|animals|The kangaroo hops swiftly across the plain.
PENGUIN|企鵝|🐧|PEN-GUIN|animals|The penguin waddles happily over the ice.
DOLPHIN|海豚|🐬|DOL-PHIN|animals|The clever dolphin leaps through the waves.
CROCODILE|鱷魚|🐊|CRO-CO-DILE|animals|The crocodile floats silently near the bank.
SQUIRREL|松鼠|🐿️|SQUIR-REL|animals|The squirrel hides acorns inside the oak tree.
HEDGEHOG|刺蝟|🦔|HEDGE-HOG|animals|The tiny hedgehog curls into a spiky ball.
BUTTERFLY|蝴蝶|🦋|BUT-TER-FLY|animals|A blue butterfly lands gently on the daisy.
DRAGONFLY|蜻蜓|🪰|DRA-GON-FLY|animals|The dragonfly hovers above the quiet pond.
LADYBUG|瓢蟲|🐞|LA-DY-BUG|animals|A spotted ladybug rests on my sleeve.
SPIDER|蜘蛛|🕷️|SPI-DER|animals|The spider spins a neat web between branches.
OCTOPUS|八爪魚|🐙|OC-TO-PUS|animals|The octopus swims softly using eight arms.
JELLYFISH|水母|🪼|JEL-LY-FISH|animals|The jellyfish glows gently beneath the sea.
STARFISH|海星|⭐|STAR-FISH|animals|A pink starfish clings safely to the rock.
SEAHORSE|海馬|🐴|SEA-HORSE|animals|The tiny seahorse holds onto green seaweed.
LOBSTER|龍蝦|🦞|LOB-STER|animals|The red lobster hides under coral stones.
PEACOCK|孔雀|🦚|PEA-COCK|animals|The peacock spreads its bright green feathers.
FLAMINGO|火烈鳥|🦩|FLA-MIN-GO|animals|The flamingo balances calmly on one leg.
PARROT|鸚鵡|🦜|PAR-ROT|animals|The colourful parrot repeats hello cheerfully.
PIGEON|白鴿|🕊️|PI-GEON|animals|A grey pigeon pecks crumbs beside the bench.
SPARROW|麻雀|🐦|SPAR-ROW|animals|Two sparrows chirp outside our classroom.
EAGLE|老鷹|🦅|EA-GLE|animals|The eagle soars high above the rocky peak.
FALCON|獵鷹|🦅|FAL-CON|animals|The falcon dives sharply towards the field.
BEAVER|河狸|🦫|BEA-VER|animals|The beaver builds a sturdy dam with twigs.
RACCOON|浣熊|🦝|RAC-COON|animals|The raccoon washes its berries in the stream.
BADGER|獾|🦡|BAD-GER|animals|The badger digs a cosy tunnel underground.
HAMSTER|倉鼠|🐹|HAM-STER|animals|My hamster runs cheerfully on its wheel.
DONKEY|驢子|🫏|DON-KEY|animals|The gentle donkey carries baskets up the hill.
BUFFALO|水牛|🐃|BUF-FA-LO|animals|The water buffalo rests beside the river.
LEOPARD|花豹|🐆|LEO-PARD|animals|The leopard naps calmly on a thick branch.
CHEETAH|獵豹|🐆|CHEE-TAH|animals|The cheetah runs faster than every land animal.
PANTHER|黑豹|🐈‍⬛|PAN-THER|animals|The sleek panther moves quietly at dusk.
GORILLA|大猩猩|🦍|GO-RIL-LA|animals|The gorilla peels a banana with care.
CHIMP|黑猩猩|🐒|CH-IMP|animals|The smart chimp solves a simple puzzle.
WALRUS|海象|🦭|WAL-RUS|animals|The walrus naps peacefully on the icy shore.
MEERKAT|狐獴|🦦|MEER-KAT|animals|The meerkat stands tall keeping watch.
WOMBAT|袋熊|🐻|WOM-BAT|animals|The chunky wombat digs cool burrows.
IGUANA|鬣蜥|🦎|I-GUA-NA|animals|The green iguana basks on a warm stone.
CHAMELEON|變色龍|🦎|CHA-ME-LE-ON|animals|The chameleon blends smoothly with green leaves.
LIZARD|蜥蜴|🦎|LI-ZARD|animals|A quick lizard darts behind the flowerpot.
MOSQUITO|蚊子|🦟|MOS-QUI-TO|animals|Close the window screen to stop each mosquito.
CRICKET|蟋蟀|🦗|CRIC-KET|animals|A cricket chirps softly in the summer grass.
BEETLE|甲蟲|🪲|BEE-TLE|animals|A shiny beetle crawls along the bark.
MOTH|飛蛾|🦋|M-OTH|animals|The pale moth flutters near the garden lamp.
SWALLOW|燕子|🐦|SWAL-LOW|animals|The swallow flies swiftly after spring rain.
OSTRICH|鴕鳥|🦤|OS-TRICH|animals|The tall ostrich runs fast on long legs.
ALPACA|羊駝|🦙|AL-PA-CA|animals|Soft yarn comes from the fluffy alpaca.
LLAMA|大羊駝|🦙|LLA-MA|animals|The friendly llama walks along the trail.
NOODLES|湯麵|🍜|NOO-DLES|food|We order hot wonton noodles for lunch.
DUMPLING|餃子|🥟|DUMP-LING|food|Grandma folds neat dumpling skins with care.
SANDWICH|三文治|🥪|SAND-WICH|food|I pack a tuna sandwich for our outing.
PANCAKE|班戟|🥞|PAN-CAKE|food|Warm pancakes taste great with maple syrup.
WAFFLE|格仔餅|🧇|WAF-FLE|food|The golden waffle smells sweet and crispy.
MUFFIN|鬆餅|🧁|MUF-FIN|food|She bakes blueberry muffins for the class.
CUPCAKE|紙杯蛋糕|🧁|CUP-CAKE|food|Each cupcake wears pink frosting on top.
DONUT|冬甩|🍩|DO-NUT|food|A glazed donut sits beside my milk cup.
BISCUIT|餅乾|🍪|BIS-CUIT|food|Dip the oat biscuit lightly in warm milk.
CEREAL|穀物早餐|🥣|CE-RE-AL|food|Crunchy cereal gives me energy each morning.
OMELETTE|奄列|🍳|O-ME-LETTE|food|Dad folds a fluffy cheese omelette quickly.
PORRIDGE|白粥|🥣|POR-RIDGE|food|Warm porridge comforts me on rainy mornings.
SUSHI|壽司|🍣|SU-SHI|food|Fresh salmon sushi looks neat on the tray.
PASTA|意粉|🍝|PAS-TA|food|Tomato pasta is Mia's favourite dinner.
SPAGHETTI|義大利麵|🍝|SPA-GHET-TI|food|Twirl the long spaghetti around your fork.
CURRY|咖哩|🍛|CUR-RY|food|Mild chicken curry smells wonderful tonight.
STEW|燉菜|🍲|ST-EW|food|Warm vegetable stew bubbles on the stove.
ROAST|烤肉|🍖|RO-AST|food|Sunday roast smells delicious across the flat.
SAUSAGE|香腸|🌭|SAU-SAGE|food|We grill two small sausages at the barbecue.
BACON|煙肉|🥓|BA-CON|food|Crispy bacon pairs nicely with scrambled eggs.
TOFU|豆腐|🍲|TO-FU|food|Soft tofu absorbs the tasty ginger sauce.
CABBAGE|椰菜|🥬|CAB-BAGE|food|Green cabbage stays crunchy in the stir-fry.
SPINACH|菠菜|🥬|SPI-NACH|food|Eating spinach gives us useful vitamins.
BROCCOLI|西蘭花|🥦|BROC-CO-LI|food|Steamed broccoli looks like tiny green trees.
LETTUCE|生菜|🥬|LET-TUCE|food|Crisp lettuce keeps the sandwich fresh.
CUCUMBER|青瓜|🥒|CU-CUM-BER|food|Cold cucumber slices taste super refreshing.
PUMPKIN|南瓜|🎃|PUMP-KIN|food|Sweet pumpkin soup tastes lovely in autumn.
MUSHROOM|蘑菇|🍄|MUSH-ROOM|food|Brown mushrooms grow under shady oak trees.
GARLIC|蒜頭|🧄|GAR-LIC|food|A clove of garlic scents the fried rice.
GINGER|生薑|🫚|GIN-GER|food|Warm ginger tea soothes a tickly throat.
PEPPER|青椒|🫑|PEP-PER|food|Sweet yellow pepper brightens up the salad.
AVOCADO|牛油果|🥑|A-VO-CA-DO|food|Creamy avocado spreads softly on toast.
COCONUT|椰子|🥥|CO-CO-NUT|food|Cool coconut water tastes fresh outdoors.
PINEAPPLE|菠蘿|🍍|PINE-AP-PLE|food|Golden pineapple buns are famous in Hong Kong.
STRAWBERRY|士多啤梨|🍓|STRAW-BER-RY|food|Each ripe strawberry tastes sweet and juicy.
BLUEBERRY|藍莓|🫐|BLUE-BER-RY|food|Add fresh blueberries to your morning bowl.
WATERMELON|西瓜|🍉|WA-TER-ME-LON|food|Cold watermelon cools us down in August.
PAPAYA|木瓜|🥭|PA-PA-YA|food|Ripe papaya is bright orange inside.
LYCHEE|荔枝|🍒|LY-CHEE|food|Sweet summer lychees peel easily by hand.
CHERRY|車厘子|🍒|CHER-RY|food|Two shiny cherries sit atop the cream cake.
PEANUT|花生|🥜|PEA-NUT|food|Roasted peanuts smell warm at the fair.
ALMOND|杏仁|🌰|AL-MOND|food|Crunchy almonds make a healthy school snack.
WALNUT|核桃|🌰|WAL-NUT|food|Grandpa cracks a walnut with a small tool.
PUDDING|布甸|🍮|PUD-DING|food|Mango pudding jiggles softly on the spoon.
CUSTARD|吉士|🥧|CUS-TARD|food|Warm egg tarts hold silky sweet custard.
POPCORN|爆谷|🍿|POP-CORN|food|We share salty popcorn during movie night.
CHOCOLATE|朱古力|🍫|CHO-CO-LATE|food|Dark chocolate melts slowly on the tongue.
CARAMEL|焦糖|🍮|CA-RA-MEL|food|Golden caramel coats the crisp popcorn.
PEPPERONI|意式香腸|🍕|PEP-PE-RO-NI|food|Dad likes spicy pepperoni slices on pizza.
KETCHUP|茄汁|🍅|KET-CHUP|food|A tiny dab of ketchup tastes nice with fries.
HELICOPTER|直升機|🚁|HE-LI-COP-TER|transport|The rescue helicopter hovers above the peak.
AIRPLANE|客機|✈️|AIR-PLANE|transport|Our airplane climbs smoothly above the fog.
SUBMARINE|潛水艇|🤿|SUB-MA-RINE|transport|The yellow submarine dives deep beneath waves.
MOTORBIKE|電單車|🏍️|MO-TOR-BIKE|transport|Wear a thick helmet on every motorbike.
BICYCLE|腳踏車|🚲|BI-CY-CLE|transport|Oil the bicycle chain so it pedals smoothly.
TRICYCLE|三輪車|🚲|TRI-CY-CLE|transport|My toddler cousin rides a red tricycle.
AMBULANCE|救護車|🚑|AM-BU-LANCE|transport|Cars pull aside to let the ambulance pass.
FIREENGINE|消防車|🚒|FI-RE-EN-GINE|transport|The red fire engine flashes bright lights.
CARRIAGE|馬車|🐴|CAR-RIAGE|transport|The royal carriage rolls down the stone lane.
TROLLEY|手推車|🛒|TROL-LEY|transport|Push the luggage trolley slowly to the lift.
MINIBUS|小巴|🚐|MI-NI-BUS|transport|Hong Kong green minibuses climb steep hills.
CABLECAR|纜車|🚡|CA-BLE-CAR|transport|The cable car glides above Lantau trees.
SAILBOAT|帆船|⛵|SAIL-BOAT|transport|The sailboat tilts gently in the harbour breeze.
SPEEDBOAT|快艇|🚤|SPEED-BOAT|transport|The speedboat leaves foamy white trails.
ROWBOAT|划艇|🚣|ROW-BOAT|transport|We hire a wooden rowboat on the calm lake.
STEAMSHIP|蒸汽船|🚢|STEAM-SHIP|transport|Old stories feature a tall smoke steamship.
RAILWAY|鐵路|🚆|RAIL-WAY|transport|The scenic railway winds through green valleys.
HIGHWAY|公路|🛣️|HIGH-WAY|transport|Cars glide swiftly along the wide highway.
RUNWAY|跑道|✈️|RUN-WAY|transport|The plane lands gently on the long runway.
SIDEWALK|行人路|🚶|SIDE-WALK|transport|Walk calmly along the shaded sidewalk.
CROSSWALK|斑馬線|🚶|CROSS-WALK|transport|Wait for the green light at the crosswalk.
TUNNEL|隧道|🚇|TUN-NEL|transport|The bus passes through the harbour tunnel.
HARBOUR|海港|⛴️|HAR-BOUR|transport|Evening lights sparkle on Victoria Harbour.
AIRPORT|機場|🛫|AIR-PORT|transport|Arrive early at the busy international airport.
STATION|車站|🚉|STA-TION|transport|Meet me beside the main station exit.
PLATFORM|月台|🚇|PLAT-FORM|transport|Mind the gap when stepping off the platform.
TICKET|車票|🎫|TIC-KET|transport|Keep your train ticket safe until you exit.
LUGGAGE|行李|🧳|LUG-GAGE|transport|Pack only light luggage for a short trip.
SUITCASE|行李箱|🧳|SUIT-CASE|transport|Roll your purple suitcase down the ramp.
BACKPACK|背囊|🎒|BACK-PACK|transport|My water bottle fits inside the backpack.
HELMET|頭盔|⛑️|HEL-MET|transport|Buckle your helmet firmly before cycling.
SEATBELT|安全帶|💺|SEAT-BELT|transport|Fasten your seatbelt whenever the bus moves.
PEDAL|腳踏|🚲|PE-DAL|transport|Push each bike pedal smoothly uphill.
HANDLE|車把|🚲|HAN-DLE|transport|Grip the bike handle with both hands.
MIRROR|倒後鏡|🪞|MIR-ROR|transport|Drivers check the side mirror before turning.
ENGINE|引擎|⚙️|EN-GINE|transport|The quiet electric engine saves clean energy.
BRAKE|煞車|🛑|BR-AKE|transport|Squeeze the bike brake gently when stopping.
SIGNAL|燈號|🚦|SIG-NAL|transport|The traffic signal turns green for pedestrians.
COMPASS|指南針|🧭|COM-PASS|transport|A pocket compass always points toward north.
ANCHOR|船錨|⚓|AN-CHOR|transport|The sailor drops the heavy iron anchor.
PADDLE|船槳|🛶|PAD-DLE|transport|Dip each wooden paddle smoothly into water.
CARGO|貨物|📦|CAR-GO|transport|Big ships carry colourful cargo containers.
PASSENGER|乘客|🧑|PAS-SEN-GER|transport|Each passenger taps an Octopus card aboard.
JOURNEY|旅程|🗺️|JOUR-NEY|transport|The train journey passed lush green hills.
TRAFFIC|交通|🚦|TRAF-FIC|transport|Morning traffic moves slowly near the bridge.
ARRIVAL|抵達|🛬|AR-RI-VAL|transport|Check the arrival screen for the flight time.
DEPARTURE|出發|🛫|DE-PAR-TURE|transport|Our ferry departure is at half past ten.
EXPRESS|快線|🚄|EX-PRESS|transport|The airport express reaches town very quickly.
SHUTTLE|接駁車|🚌|SHUT-TLE|transport|A free shuttle bus links the two parks.
PARKING|停車場|🅿️|PAR-KING|transport|Dad finds a sunny parking space upstairs.
CLASSROOM|課室|🏫|CLASS-ROOM|school|Bright artwork decorates our cheerful classroom.
LIBRARY|圖書館|📚|LI-BRA-RY|school|Speak softly inside the quiet library.
PLAYGROUND|操場|🛝|PLAY-GROUND|school|Pupils skip rope across the playground.
TEXTBOOK|課本|📘|TEXT-BOOK|school|Highlight key dates inside your textbook.
WORKBOOK|作業簿|📒|WORK-BOOK|school|Finish page twelve in your English workbook.
NOTEBOOK|筆記簿|📓|NOTE-BOOK|school|Jot down tricky spellings in your notebook.
DICTIONARY|字典|📕|DIC-TIO-NA-RY|school|Check the meaning in a picture dictionary.
SCISSORS|剪刀|✂️|SCIS-SORS|school|Pass safety scissors handle-first to friends.
SHARPENER|刨筆機|✏️|SHAR-PE-NER|school|Empty the pencil sharpener into the bin.
BACKPACK|書包|🎒|BACK-PACK|school|Check your school timetable and pack your bag.
TIMETABLE|時間表|📅|TIME-TA-BLE|school|Music comes right after maths on our timetable.
HOMEWORK|功課|📝|HOME-WORK|school|I finish my homework right after snack time.
PROJECT|專題研習|📊|PRO-JECT|school|Our science project builds a spinning pinwheel.
POSTER|海報|🖼️|POS-TER|school|We draw a colourful Earth Day poster.
CALENDAR|月曆|🗓️|CA-LEN-DAR|school|Circle the picnic date on the class calendar.
COMPASSES|圓規|📐|COM-PAS-SES|school|Use compasses gently to draw a neat circle.
TRIANGLE|三角尺|📐|TRI-AN-GLE|school|A triangle ruler helps us draw right angles.
CALCULATOR|計數機|🧮|CAL-CU-LA-TOR|school|Try mental maths before using a calculator.
SUBJECT|科目|📚|SUB-JECT|school|Which school subject excites you the most?
SCIENCE|常識科學|🔬|SCI-ENCE|school|Science teaches us how rainbows form.
HISTORY|歷史|🏛️|HIS-TO-RY|school|Old photographs make history feel alive.
GEOGRAPHY|地理|🌍|GE-O-GRA-PHY|school|We trace tall mountain ranges in geography.
LANGUAGE|語言|💬|LAN-GUAGE|school|Practice makes every new language easier.
SPELLING|串字|🔤|SPEL-LING|school|Daily games make English spelling super fun.
GRAMMAR|文法|✍️|GRAM-MAR|school|Good grammar helps readers follow your story.
READING|閱讀|📖|REA-DING|school|Quiet reading time calms our busy minds.
WRITING|寫作|✒️|WRI-TING|school|Short clear sentences improve our writing.
DRAWING|繪畫|🎨|DRA-WING|school|Her drawing of the harbour won first prize.
PAINTING|油畫|🖼️|PAIN-TING|school|Wet painting dries flat on the sunny rack.
CHORUS|合唱團|🎶|CHO-RUS|school|Our school chorus practises every Wednesday.
CONCERT|音樂會|🎻|CON-CERT|school|Parents applaud warmly after the concert.
RECESS|小息|🔔|RE-CESS|school|We eat apple slices during morning recess.
ASSEMBLY|早會|🏫|AS-SEM-BLY|school|The principal shares kind tips at assembly.
CANTEEN|飯堂|🍱|CAN-TEEN|school|Warm lunch boxes arrive in the canteen.
CORRIDOR|走廊|🚪|COR-RI-DOR|school|Walk quietly along the tiled corridor.
STAIRCASE|樓梯|🪜|STAIR-CASE|school|Hold the rail carefully on every staircase.
LOCKER|儲物櫃|🔐|LOC-KER|school|Store your sports shoes inside your locker.
DRAWER|抽屜|🗄️|DRA-WER|school|Keep extra crayons in the top desk drawer.
PENCILCASE|筆袋|✏️|PEN-CIL-CASE|school|Zip up your striped pencil case neatly.
GLUESTICK|膠水棒|🧴|GLUE-STICK|school|A twist glue stick keeps fingers clean.
BOOKSHELF|書架|📚|BOOK-SHELF|school|Return the storybook to the bottom bookshelf.
MONITOR|班長|🎖️|MO-NI-TOR|school|The class monitor collects every sheet calmly.
PREFECT|風紀|⭐|PRE-FECT|school|A polite prefect reminds younger kids kindly.
PRINCIPAL|校長|🏫|PRIN-CI-PAL|school|Our principal greets every pupil at dawn.
UNIFORM|校服|👔|U-NI-FORM|school|Wear a clean tidy uniform every morning.
EXAM|考試|📋|EX-AM|school|Sleep early before any important exam.
RESULT|成績|📈|RE-SULT|school|Hard effort always brings a proud result.
ANSWER|答案|💡|AN-SWER|school|Explain your answer clearly in full words.
QUESTION|問題|❓|QUES-TION|school|Never be shy to ask a good question.
PRACTICE|練習|🎯|PRAC-TICE|school|Five minutes of practice beats long cramming.
SWEATER|毛衣|🧶|SWEA-TER|clothes|This rainbow sweater feels snug and cosy.
RAINCOAT|雨衣|🧥|RAIN-COAT|clothes|My yellow raincoat keeps me completely dry.
UNIFORM|制服|👔|U-NI-FORM|clothes|Our sports uniform is light and breathable.
PYJAMAS|睡衣|🛌|PY-JA-MAS|clothes|I change into soft cotton pyjamas at nine.
SLIPPERS|拖鞋|🥿|SLIP-PERS|clothes|Wear warm wool slippers on cool tiled floors.
SNEAKERS|波鞋|👟|SNEA-KERS|clothes|New white sneakers bounce on the running track.
TROUSERS|西褲|👖|TROU-SERS|clothes|Neat grey trousers fit comfortably all day.
BLOUSE|襯衫|👚|BLOU-SE|clothes|Her sky-blue blouse has tiny pearl buttons.
CARDIGAN|針織外套|🧶|CAR-DI-GAN|clothes|Grandma knits a soft cream cardigan for me.
OVERCOAT|大衣|🧥|O-VER-COAT|clothes|His wool overcoat blocks the winter wind.
SWIMSUIT|泳衣|🩱|SWIM-SUIT|clothes|Pack your swimsuit and towel for Saturday.
GOGGLES|泳鏡|🥽|GOG-GLES|clothes|Clear goggles let me see underwater cleanly.
HEADBAND|頭帶|🎀|HEAD-BAND|clothes|A knitted headband keeps her ears warm.
BRACELET|手鍊|📿|BRACE-LET|clothes|She weaves a colourful friendship bracelet.
NECKLACE|頸鍊|📿|NECK-LACE|clothes|Mum wears a delicate beaded necklace.
EARRINGS|耳環|💎|EAR-RINGS|clothes|Tiny gold earrings sparkle in the sun.
HANDBAG|手袋|👜|HAND-BAG|clothes|Mum keeps tissues inside her small handbag.
WALLET|銀包|👛|WAL-LET|clothes|Store your pocket money safely in a wallet.
UMBRELLA|雨傘|☂️|UM-BREL-LA|clothes|Open your bright umbrella when rain falls.
SUNGLASSES|太陽眼鏡|🕶️|SUN-GLAS-SES|clothes|Sunglasses shield our eyes at the beach.
BOWTIE|煲呔|🎀|BOW-TIE|clothes|He wears a tiny blue bowtie for the show.
TRACKSUIT|運動套裝|🎽|TRACK-SUIT|clothes|Our class wears matching tracksuits on Friday.
JERSEY|球衣|👕|JER-SEY|clothes|The green jersey shows number seven.
LEGGINGS|打底褲|👖|LEG-GINGS|clothes|Stretchy leggings feel comfy for yoga class.
HOODIE|連帽衛衣|🧥|HOO-DIE|clothes|My grey hoodie keeps out the evening chill.
VESTTOP|背心衫|🎽|VEST-TOP|clothes|A light vest keeps hikers cool in July.
SHAWL|披肩|🧣|SH-AWL|clothes|She drapes a soft wool shawl around herself.
PONCHO|斗篷|🧥|PON-CHO|clothes|A plastic poncho covers my school backpack.
SOCKS|襪子|🧦|S-OCKS|clothes|Striped socks peek brightly above his boots.
TIGHTS|絲襪褲|🧦|TI-GHTS|clothes|Thick tights keep legs warm under dresses.
VELVET|絲絨|👗|VEL-VET|clothes|The soft velvet ribbon shines under lamps.
DENIM|牛仔布|👖|DE-NIM|clothes|A sturdy denim jacket lasts for years.
FLANNEL|法蘭絨|👔|FLAN-NEL|clothes|Warm flannel pyjamas feel great in winter.
RIBBON|絲帶|🎀|RIB-BON|clothes|Tie a cheerful satin ribbon on the gift.
PATTERN|圖案|🧶|PAT-TERN|clothes|I love the diamond pattern on this scarf.
STRIPE|條紋|👕|STR-IPE|clothes|Red and white stripes look super bright.
CHECKER|格仔|🏁|CHEC-KER|clothes|A green checker cloth covers the table.
ZIPPER|拉鍊|🤐|ZIP-PER|clothes|Wax the sticky zipper lightly so it glides.
BUCKLE|扣子|🪝|BUC-KLE|clothes|Fasten the brass buckle neatly on your belt.
SANDALS|涼鞋|🩴|SAN-DALS|clothes|Open sandals dry quickly after beach walks.
LOAFERS|皮鞋|👞|LOA-FERS|clothes|Polished brown loafers gleam in the hall.
FLATS|平底鞋|🥿|FL-ATS|clothes|Soft flats are comfy for long city walks.
HEELS|高跟鞋|👠|HE-ELS|clothes|Mum changes into low shoes after the party.
CROWN|皇冠|👑|CR-OWN|clothes|The paper crown sparkles with foil stars.
COSTUME|服裝|🎭|COS-TUME|clothes|We sew a cute cat costume for Drama Day.
FABRIC|布料|🧵|FAB-RIC|clothes|Choose soft cotton fabric for baby blankets.
THREAD|縫線|🧵|THR-EAD|clothes|Match the yellow thread to your knitted hem.
NEEDLE|縫針|🪡|NEE-DLE|clothes|Store every sewing needle safely in a case.
STITCH|針步|🧶|ST-ITCH|clothes|Each tiny stitch holds the felt heart tight.
BEDROOM|睡房|🛏️|BED-ROOM|home|Sunlight streams into my tidy bedroom.
KITCHEN|廚房|🍳|KIT-CHEN|home|Lovely baking smells fill our warm kitchen.
BATHROOM|浴室|🛁|BATH-ROOM|home|Keep the bathroom floor clean and dry.
HALLWAY|玄關|🚪|HALL-WAY|home|Place wet umbrellas neatly in the hallway.
BALCONY|露台|🪴|BAL-CO-NY|home|Mint plants grow brightly on our balcony.
GARAGE|車房|🚗|GA-RAGE|home|Bikes rest neatly inside the cool garage.
GARDEN|花園|🌻|GAR-DEN|home|Colourful butterflies visit our back garden.
CEILING|天花板|🏠|CEI-LING|home|Paper stars hang gently from the ceiling.
CUPBOARD|廚櫃|🗄️|CUP-BOARD|home|Stack clean bowls inside the top cupboard.
WARDROBE|衣櫃|👗|WAR-DROBE|home|Hang school shirts neatly in the wardrobe.
BOOKCASE|書櫃|📚|BOOK-CASE|home|Encyclopaedias stand tall on the bookcase.
CUSHION|咕𠱸|🛋️|CU-SHION|home|Soft knitted cushions decorate the sofa.
BLANKET|毛毯|🛌|BLAN-KET|home|Wrap yourself in a soft fleece blanket.
MATTRESS|床褥|🛏️|MAT-TRESS|home|Flip the firm mattress twice every year.
DOORBELL|門鈴|🔔|DOOR-BELL|home|The cheerful doorbell rings when guests arrive.
MAILBOX|信箱|📬|MAIL-BOX|home|Check the red mailbox for postcards daily.
TOASTER|多士爐|🍞|TOAS-TER|home|Crispy toast pops up from the toaster.
BLENDER|攪拌機|🥤|BLEN-DER|home|Mix mango and milk inside the blender.
FREEZER|冰格|🧊|FREE-ZER|home|Store homemade ice pops in the freezer.
FRIDGE|雪櫃|🧊|FRI-DGE|home|Keep fresh milk cold inside the fridge.
DISHWASHER|洗碗機|🍽️|DISH-WA-SHER|home|Load rinsed plates inside the dishwasher.
VACUUM|吸塵機|🧹|VA-CU-UM|home|The quiet vacuum cleans the carpet fast.
DUSTER|雞毛掃|🪶|DUS-TER|home|Brush dust off shelves with a soft duster.
SHOWER|花灑|🚿|SHO-WER|home|Take a short warm shower to save water.
SHAMPOO|洗頭水|🧴|SHAM-POO|home|Rinse every bubble of shampoo away.
TOOTHPASTE|牙膏|🪥|TOOTH-PASTE|home|Use a pea-sized drop of toothpaste.
CANDLE|蠟燭|🕯️|CAN-DLE|home|Never leave a lit candle unattended.
LANTERN|燈籠|🏮|LAN-TERN|home|Rabbit lanterns glow warmly during autumn.
TEAPOT|茶壺|🫖|TEA-POT|home|Pour jasmine tea calmly from the teapot.
SAUCER|茶碟|☕|SAU-CER|home|Set the warm teacup softly on its saucer.
NAPKIN|餐巾|🧻|NAP-KIN|home|Wipe your mouth politely with a napkin.
CUTLERY|餐具|🍴|CUT-LE-RY|home|Wash all stainless cutlery after dinner.
CHOPSTICK|筷子|🥢|CHOP-STICK|home|Practice holding wooden chopsticks neatly.
SPATULA|鑊鏟|🍳|SPA-TU-LA|home|Flip the pancake cleanly using a spatula.
GRATER|刨絲器|🧀|GRA-TER|home|Grate yellow cheese carefully over pasta.
LADLE|湯勺|🍲|LA-DLE|home|Scoop warm corn soup using the ladle.
APPLIANCE|電器|🔌|AP-PLI-ANCE|home|Unplug every unused appliance to save power.
SOCKET|插座|🔌|SOC-KET|home|Keep fingers away from every wall socket.
SWITCH|開關|💡|SWI-TCH|home|Flip off the light switch when leaving.
CARPET|地毯|🧶|CAR-PET|home|Vacuum the soft green carpet once a week.
DOORMAT|門口地墊|🚪|DOOR-MAT|home|Shake dust out of the front doormat.
VASE|花瓶|🏺|V-ASE|home|Fresh lilies brighten up the glass vase.
PLANTER|花盆|🪴|PLAN-TER|home|Herbs grow nicely inside the clay planter.
STOOL|凳子|🪑|ST-OOL|home|Sit safely on the sturdy wooden stool.
BENCH|長凳|🪑|B-ENCH|home|We tie our shoes on the entryway bench.
HAMPER|洗衣籃|🧺|HAM-PER|home|Drop dirty socks inside the laundry hamper.
BADMINTON|羽毛球|🏸|BAD-MIN-TON|sports|We hit the shuttlecock smoothly in badminton.
BASKETBALL|籃球|🏀|BAS-KET-BALL|sports|Dribble the basketball low down the court.
VOLLEYBALL|排球|🏐|VOL-LEY-BALL|sports|Bump the volleyball softly over the net.
FOOTBALL|足球|⚽|FOOT-BALL|sports|Our school football team trains on Tuesdays.
BASEBALL|棒球|⚾|BASE-BALL|sports|Swing the baseball bat smoothly and watch.
SOFTBALL|壘球|🥎|SOFT-BALL|sports|Catch the yellow softball cleanly in your glove.
HANDBALL|手球|🤾|HAND-BALL|sports|Quick passing makes handball super exciting.
SWIMMING|游泳|🏊|SWIM-MING|sports|Swimming cools everyone down on hot days.
RUNNING|跑步|🏃|RUN-NING|sports|Steady running builds strong happy lungs.
JUMPING|跳躍|🦘|JUM-PING|sports|Skipping and jumping keep legs lively.
SKIPPING|跳繩|🪢|SKIP-PING|sports|Group skipping takes rhythm and teamwork.
ARCHERY|射箭|🏹|AR-CHE-RY|sports|Archery demands steady eyes and calm breathing.
FENCING|劍擊|🤺|FEN-CING|sports|Hong Kong athletes shine brightly in fencing.
KARATE|空手道|🥋|KA-RA-TE|sports|Karate teaches respect as well as strength.
TAEKWONDO|跆拳道|🥋|TAE-KWON-DO|sports|High kicks look crisp in taekwondo class.
BOWLING|保齡球|🎳|BOW-LING|sports|Aim down the shiny bowling lane smoothly.
CLIMBING|攀石|🧗|CLIM-BING|sports|Indoor wall climbing builds hand grip fast.
KAYAKING|獨木舟|🛶|KA-YA-KING|sports|We enjoyed peaceful kayaking near Sai Kung.
SAILING|帆船|⛵|SAI-LING|sports|Sunny sailing teaches kids about wind speed.
SKATING|溜冰|⛸️|SKA-TING|sports|Ice skating glides silently across the rink.
SURFING|滑浪|🏄|SUR-FING|sports|Watch sea safety rules before surfing.
SKIING|滑雪|⛷️|SKI-ING|sports|Bright jackets stand out on snowy skiing hills.
JOGGING|緩步跑|🏃|JOG-GING|sports|Evening jogging helps clear a tired mind.
CYCLIST|單車手|🚴|CY-CLIST|sports|Each cyclist checks tyre pressure beforehand.
ATHLETE|運動員|🏃|ATH-LETE|sports|Every athlete trains kindly and steadily.
STADIUM|運動場|🏟️|STA-DI-UM|sports|Thousands cheer inside the sunny stadium.
TROPHY|獎盃|🏆|TRO-PHY|sports|Our relay trophy gleams on the shelf.
WHISTLE|哨子|📣|WHIS-TLE|sports|Start running when you hear the whistle.
RACKET|球拍|🏸|RAC-KET|sports|Hold your badminton racket lightly.
PADDLE|乒乓球拍|🏓|PAD-DLE|sports|Tap the ball gently with the red paddle.
HELMET|安全帽|⛑️|HEL-MET|sports|Snap the chin strap firmly under your jaw.
BATON|接力棒|🏃|BA-TON|sports|Pass the baton smoothly without looking back.
HURDLE|跨欄|🏃|HUR-DLE|sports|Leap cleanly above each low hurdle.
MARATHON|馬拉松|🏅|MA-RA-THON|sports|Runners pace themselves in a long marathon.
PRACTICE|操練|⏱️|PRAC-TICE|sports|Warm up gently before every team practice.
WARMUP|熱身|🤸|WARM-UP|sports|A five-minute warmup protects your muscles.
VICTORY|勝利|🎉|VIC-TO-RY|sports|Shake hands happily after victory or defeat.
CONTEST|比賽|🏅|CON-TEST|sports|Join the friendly drawing contest this week.
TOURNAMENT|錦標賽|🏆|TOUR-NA-MENT|sports|Twelve schools enter the chess tournament.
BALANCE|平衡|⚖️|BA-LANCE|sports|Hold your balance steadily on one foot.
STAMINA|耐力|💪|STA-MI-NA|sports|Daily play slowly builds strong stamina.
SPRINTING|衝刺|💨|SPRIN-TING|sports|Sprinting fast feels like flying briefly.
STRETCHING|伸展|🧘|STRET-CHING|sports|Gentle stretching prevents sore legs tomorrow.
KICKOFF|開球|⚽|KICK-OFF|sports|Players gather cleanly before kickoff.
GOALIE|守門員|🧤|GOA-LIE|sports|The brave goalie dives to stop the ball.
SHOULDER|肩膀|💪|SHOUL-DER|body|Relax your shoulders when writing neatly.
STOMACH|肚子|🤰|STO-MACH|body|Chew calmly so your stomach feels happy.
FOREHEAD|額頭|🙂|FORE-HEAD|body|Mum touches my forehead gently when tired.
THROAT|喉嚨|🧣|THR-OAT|body|Warm honey water calms a dry throat.
MUSCLE|肌肉|💪|MUS-CLE|body|Every muscle grows stronger through play.
SKELETON|骨骼|🦴|SKE-LE-TON|body|Our skeleton supports our entire body frame.
TONGUE|舌頭|👅|TON-GUE|body|Wash your tongue gently when brushing teeth.
KNUCKLE|指節|✊|KNUC-KLE|body|Warm hands keep every knuckle flexible.
NOSTRIL|鼻孔|👃|NOS-TRIL|body|Breathe cool air smoothly through your nostrils.
EYELID|眼皮|👁️|EYE-LID|body|Heavy eyelids tell us bedtime is near.
TEMPLE|太陽穴|😌|TEM-PLE|body|Massage your temples softly when resting.
SPINE|脊椎|🧍|SP-INE|body|Keep your spine tall while sitting at desks.
LUNG|肺部|🫁|L-UNG|body|Fresh park air fills both lungs gladly.
BLOOD|血液|❤️|BL-OOD|body|Your heart pumps warm blood everywhere.
PULSE|脈搏|💓|PUL-SE|body|Feel your steady pulse inside your wrist.
KIDNEY|腎臟|💧|KID-NEY|body|Clean water helps your kidneys stay healthy.
THIGH|大腿|🦵|TH-IGH|body|Strong thigh muscles help us climb hills.
SOLE|腳底|🦶|S-OLE|body|Soft socks cushion the sole of each foot.
ARCH|足弓|🦶|A-RCH|body|Good shoes support the arch of your foot.
VOICE|聲音|🗣️|VOI-CE|body|Use a clear friendly voice when answering.
BREATH|呼吸|🌬️|BR-EATH|body|Take one slow deep breath to stay calm.
POSTURE|坐姿|🪑|POS-TURE|body|Good posture keeps your back feeling fresh.
DIMPLE|酒窩|😊|DIM-PLE|body|Cute dimples appear whenever Leo smiles.
FRECKLE|雀斑|🌞|FREC-KLE|body|Tiny freckles dot his nose after beach days.
WRINKLE|皺紋|👵|WRIN-KLE|body|Grandma's laugh wrinkles look super warm.
EYEBALL|眼球|👀|EYE-BALL|body|Look far outside to relax your eyeballs.
MOLAR|大牙|🦷|MO-LAR|body|Strong molars grind apples into tiny bits.
GUM|牙肉|🦷|G-UM|body|Brush softly near your pink gums daily.
BEARD|鬍鬚|🧔|B-EARD|body|Santa's fluffy white beard looks cosy.
CHEEK|面頰|😊|CH-EEK|body|Cool wind paints my cheeks bright rosy.
FINGERTIP|指尖|👆|FIN-GER-TIP|body|Gently trace the yarn with your fingertip.
TOENAIL|腳甲|🦶|TOE-NAIL|body|Clean toenails neatly after beach trips.
FOREARM|前臂|💪|FORE-ARM|body|Balance the tray firmly on your forearm.
PELVIS|盆骨|🧍|PEL-VIS|body|Yoga keeps the lower back and hips comfy.
WINDPIPE|氣管|🫁|WIND-PIPE|body|Chew slowly so food skips the windpipe.
HAIRLINE|髮線|💇|HAIR-LINE|body|Sweat collects softly along my hairline.
EARLOBE|耳垂|👂|EAR-LOBE|body|Cold air tingles lightly on each earlobe.
SUNBURN|曬傷|☀️|SUN-BURN|body|Apply lotion so you avoid bright sunburn.
BLISTER|水泡|🩹|BLIS-TER|body|Good socks prevent any painful heel blister.
SNEEZE|打噴嚏|🤧|SN-EEZE|body|Use a tissue whenever you sneeze loudly.
COUGH|咳嗽|😷|C-OUGH|body|Warm water helps settle a small cough.
YAWN|打呵欠|🥱|Y-AWN|body|One big yawn means sleep time has come.
HICCUP|打嗝|😮|HIC-CUP|body|Sip cool water slowly to stop a hiccup.
THUNDER|雷聲|⛈️|THUN-DER|weather|Loud thunder rumbles behind dark clouds.
LIGHTNING|閃電|⚡|LIGHT-NING|weather|Bright lightning flashes across the sea.
RAINBOW|彩虹|🌈|RAIN-BOW|weather|A seven-colour rainbow arches over hills.
TYPHOON|颱風|🌀|TY-PHOON|weather|Tape windows safely before a typhoon hits.
DRIZZLE|毛毛雨|🌦️|DRIZ-ZLE|weather|A gentle drizzle dampens the school path.
BLIZZARD|暴風雪|🌨️|BLIZ-ZARD|weather|Thick snow swirls inside a howling blizzard.
MONSOON|季候風|🌧️|MON-SOON|weather|Summer monsoon brings heavy warm showers.
TORNADO|龍捲風|🌪️|TOR-NA-DO|weather|We learned how tall tornado clouds spin.
SUNSHINE|陽光|☀️|SUN-SHINE|weather|Bright morning sunshine wakes the flowers.
SUNRISE|日出|🌅|SUN-RISE|weather|Pink skies glow softly during sunrise.
SUNSET|日落|🌇|SUN-SET|weather|Orange clouds shine brightly at sunset.
FORECAST|天氣預報|📺|FORE-CAST|weather|Check the weather forecast before hiking.
TEMPERATURE|氣溫|🌡️|TEM-PE-RA-TURE|weather|The morning temperature dropped five degrees.
HUMIDITY|濕度|💧|HU-MI-DI-TY|weather|High humidity makes towels dry slowly.
RAINFALL|雨量|🌧️|RAIN-FALL|weather|Heavy rainfall fills the calm reservoirs.
SNOWFLAKE|雪花|❄️|SNOW-FLAKE|weather|Every tiny snowflake owns a unique shape.
HAILSTONE|冰雹|🧊|HAIL-STONE|weather|Small icy hailstones bounce off the roof.
PUDDLE|水窪|💦|PUD-DLE|weather|Splash carefully beside the roadside puddle.
DROUGHT|旱災|🏜️|DROU-GHT|weather|Plants thirst quietly during a long drought.
FLOODING|水浸|🌊|FLOO-DING|weather|Clear street drains help prevent flooding.
OVERCAST|密雲|☁️|O-VER-CAST|weather|Overcast skies keep the afternoon breezy.
FREEZING|冰凍|🥶|FREE-ZING|weather|Wear a thick coat in freezing wind.
STEAMING|悶熱|♨️|STEA-MING|weather|The pavement feels steaming after rain.
BREEZY|清涼|🍃|BREE-ZY|weather|Today feels wonderfully breezy for kites.
STORMY|暴風|⛈️|STOR-MY|weather|Postpone boat trips on stormy afternoons.
MISTY|霧濛濛|🌫️|MIS-TY|weather|Tall peaks hide inside a misty blanket.
FROSTY|結霜|❄️|FROS-TY|weather|Frosty mornings sparkle across the grass.
TROPICAL|熱帶|🌴|TRO-PI-CAL|weather|Hong Kong has a warm tropical climate.
CLIMATE|氣候|🌍|CLI-MATE|weather|Planting trees supports a gentle climate.
SEASONS|季節|🍂|SEA-SONS|weather|Four cheerful seasons paint our year.
STARLIGHT|星光|✨|STAR-LIGHT|weather|Camping hills shine softly under starlight.
MOONLIGHT|月光|🌙|MOON-LIGHT|weather|Calm waves shimmer in silver moonlight.
SHADOW|影子|👤|SHA-DOW|weather|My shadow grows longer late in the day.
HORIZON|地平線|🌅|HO-RI-ZON|weather|Ships vanish slowly past the horizon.
DEGREE|度數|🌡️|DE-GREE|weather|Today reaches a comfortable twenty degrees.
BAROMETER|氣壓計|🧭|BA-RO-ME-TER|weather|A barometer helps sailors track storms.
CYCLONE|氣旋|🌀|CY-CLONE|weather|Strong winds spiral around a tropical cyclone.
DAYLIGHT|日光|☀️|DAY-LIGHT|weather|Summer brings longer cheerful daylight hours.
TWILIGHT|黃昏|🌆|TWI-LIGHT|weather|Fireflies blink gently during soft twilight.
SHADE|樹蔭|🌳|SH-ADE|weather|Sit calmly in the cool oak tree shade.
HOSPITAL|醫院|🏥|HOS-PI-TAL|places|Doctors care kindly for patients at hospital.
PHARMACY|藥房|💊|PHAR-MA-CY|places|Pick up cough syrup at the pharmacy.
MUSEUM|博物館|🏛️|MU-SE-UM|places|Dinosaurs stand tall inside the museum.
AQUARIUM|水族館|🐠|A-QUA-RI-UM|places|Colourful fish glide inside the aquarium.
THEATRE|劇院|🎭|THEA-TRE|places|Curtains rise quietly inside the theatre.
GALLERY|美術館|🖼️|GAL-LE-RY|places|Paintings hang brightly in the art gallery.
BAKERY|麵包店|🥖|BA-KE-RY|places|Warm croissants cool inside the bakery.
SUPERMARKET|超級市場|🛒|SU-PER-MAR-KET|places|We buy milk and oats at the supermarket.
BOOKSHOP|書店|📚|BOOK-SHOP|places|That cosy bookshop smells like crisp paper.
RESTAURANT|餐廳|🍽️|RES-TAU-RANT|places|Families gather warmly in the restaurant.
STADIUM|體育館|🏟️|STA-DI-UM|places|Fans wave flags across the packed stadium.
PLAYGROUND|遊樂場|🛝|PLAY-GROUND|places|Soft mats line the modern playground.
HARBOUR|維港|🚢|HAR-BOUR|places|Lights reflect brightly across the harbour.
MOUNTAIN|高山|⛰️|MOUN-TAIN|places|Cool breeze greets hikers up the mountain.
VALLEY|山谷|🏞️|VAL-LEY|places|A winding stream flows through the valley.
WATERFALL|瀑布|💦|WA-TER-FALL|places|White mist rises beside the waterfall.
MEADOW|草坪|🌼|MEA-DOW|places|Daisies bloom widely across the meadow.
DESERT|沙漠|🏜️|DE-SERT|places|Dry golden sand stretches across the desert.
JUNGLE|叢林|🌴|JUN-GLE|places|Parrots call loudly inside the jungle.
VOLCANO|火山|🌋|VOL-CA-NO|places|Old lava cools along the quiet volcano.
CANYON|峽谷|🏜️|CAN-YON|places|Red rocks tower steeply in the canyon.
HARVEST|豐收園|🌾|HAR-VEST|places|Autumn visits fill the harvest orchard.
ORCHARD|果園|🍎|OR-CHARD|places|We pick crisp apples at the orchard.
VINEYARD|葡萄園|🍇|VINE-YARD|places|Green vines climb sunny vineyard slopes.
CAMPGROUND|露營地|⛺|CAMP-GROUND|places|Tents glow warmly on the campground.
PICNIC|野餐區|🧺|PIC-NIC|places|Spread the checked blanket at the picnic spot.
CORNER|轉角|↪️|COR-NER|places|Turn right at the sunny bookshop corner.
AVENUE|大道|🛣️|A-VE-NUE|places|Wide leafy trees shade the calm avenue.
SQUARE|廣場|🏛️|SQU-ARE|places|Children feed doves in the town square.
FOUNTAIN|噴泉|⛲|FOUN-TAIN|places|Water sparkles above the round fountain.
MONUMENT|紀念碑|🗽|MO-NU-MENT|places|Visitors read signs beside the monument.
PALACE|宮殿|🏰|PA-LACE|places|Golden roofs shine atop the old palace.
FACTORY|工廠|🏭|FAC-TO-RY|places|Workers test toys cleanly at the factory.
WAREHOUSE|倉庫|📦|WARE-HOUSE|places|Boxes wait neatly inside the warehouse.
WORKSHOP|工作坊|🛠️|WORK-SHOP|places|We sew wool dolls inside the craft workshop.
STUDIO|畫室|🎨|STU-DI-O|places|Sunlight pours across the painting studio.
OFFICE|寫字樓|🏢|OF-FICE|places|Computers hum quietly in the bright office.
ENTRANCE|入口|🚪|EN-TRANCE|places|Meet your classmates beside the entrance.
EXIT|出口|🚪|EX-IT|places|Follow green arrows toward the safe exit.
LOBBY|大堂|🏨|LOB-BY|places|Warm lamps welcome guests into the lobby.
CORRIDOR|長廊|🚶|COR-RI-DOR|places|Art posters line the sunny corridor.
BASEMENT|地庫|🅿️|BASE-MENT|places|Extra chairs sit neatly in the basement.
ATTIC|閣樓|🏠|AT-TIC|places|Old photo albums rest inside the attic.
ROOFTOP|天台|🌆|ROOF-TOP|places|Potted herbs thrive on our breezy rooftop.
FOYER|前廳|🚪|FOY-ER|places|Hang damp coats neatly in the foyer.
`;

export const HARD_RAW = `
ARCHITECT|建築師|📐|AR-CHI-TECT|jobs|The architect designs airy eco-friendly schools.
SCIENTIST|科學家|🔬|SCI-EN-TIST|jobs|The scientist tests clean solar materials daily.
ASTRONOMER|天文學家|🔭|AS-TRO-NO-MER|jobs|The astronomer studies distant shimmering galaxies.
BIOLOGIST|生物學家|🧬|BI-O-LO-GIST|jobs|The biologist observes coral reefs underwater.
CHEMIST|化學家|🧪|CHEM-IST|jobs|The chemist measures liquids accurately in flasks.
GEOLOGIST|地質學家|🪨|GE-O-LO-GIST|jobs|The geologist maps ancient coastal rock layers.
BOTANIST|植物學家|🌿|BO-TA-NIST|jobs|The botanist names rare ferns on the mountain.
PHARMACIST|藥劑師|💊|PHAR-MA-CIST|jobs|The pharmacist explains medicine doses patiently.
VETERINARIAN|獸醫|🐾|VE-TE-RI-NA-RI-AN|jobs|The veterinarian heals injured sea birds gently.
PEDIATRICIAN|兒科醫生|🩺|PE-DI-A-TRI-CIAN|jobs|The pediatrician checks young pupils cheerfully.
PSYCHOLOGIST|心理學家|🧠|PSY-CHO-LO-GIST|jobs|The psychologist helps students manage worries.
COUNSELLOR|輔導員|🤝|COUN-SEL-LOR|jobs|Our school counsellor listens with kindness.
ARCHAEOLOGIST|考古學家|🏺|AR-CHAE-O-LO-GIST|jobs|The archaeologist brushes dust off ancient pottery.
HISTORIAN|歷史學家|📜|HIS-TO-RI-AN|jobs|The historian translates old harbour diaries.
JOURNALIST|新聞工作者|📰|JOUR-NA-LIST|jobs|The journalist writes balanced local reports.
INTERPRETER|傳譯員|🌐|IN-TER-PRE-TER|jobs|The interpreter translates speeches accurately.
TRANSLATOR|翻譯員|📖|TRANS-LA-TOR|jobs|The translator adapts folk tales into English.
ILLUSTRATOR|插畫家|🖌️|IL-LUS-TRA-TOR|jobs|The illustrator draws cosy yarn storybook scenes.
ANIMATOR|動畫師|🎞️|A-NI-MA-TOR|jobs|The animator brings knitted characters to life.
COMPOSER|作曲家|🎼|COM-PO-SER|jobs|The composer arranges music for young choirs.
ORCHESTRATOR|編曲家|🎻|OR-CHES-TRA-TOR|jobs|The orchestrator blends flutes with warm strings.
CHOREOGRAPHER|編舞師|💃|CHO-RE-O-GRA-PHER|jobs|The choreographer creates lively group dances.
CURATOR|策展人|🖼️|CU-RA-TOR|jobs|The curator arranges paintings with soft lighting.
DIPLOMAT|外交官|🌍|DI-PLO-MAT|jobs|The diplomat encourages peaceful cooperation.
AMBASSADOR|大使|🤝|AM-BAS-SA-DOR|jobs|The ambassador welcomes international youth groups.
ECONOMIST|經濟學家|📊|E-CO-NO-MIST|jobs|The economist tracks how green cities grow.
STATISTICIAN|統計師|📈|STA-TIS-TI-CIAN|jobs|The statistician turns survey rows into charts.
ACCOUNTANT|會計師|🧮|AC-COUN-TANT|jobs|The accountant balances community club budgets.
ATTORNEY|律師|⚖️|AT-TOR-NEY|jobs|The attorney explains fair rules clearly.
BARRISTER|大律師|⚖️|BAR-RIS-TER|jobs|The barrister presents evidence calmly in court.
MAGISTRATE|裁判官|🏛️|MA-GIS-TRATE|jobs|The magistrate listens carefully before ruling.
PARAMEDIC|救護員|🚑|PA-RA-ME-DIC|jobs|The paramedic comforts injured hikers quickly.
NUTRITIONIST|營養師|🥗|NU-TRI-TIO-NIST|jobs|The nutritionist designs balanced school menus.
PHYSIOTHERAPIST|物理治療師|🤸|PHY-SI-O-THE-RA-PIST|jobs|The physiotherapist guides gentle recovery moves.
OPTOMETRIST|視光師|👓|OP-TO-ME-TRIST|jobs|The optometrist checks young eyes once yearly.
PROGRAMMER|程式員|💻|PRO-GRAM-MER|jobs|The programmer builds playful learning websites.
DEVELOPER|開發者|🧑‍💻|DE-VE-LO-PER|jobs|The developer fixes bugs calmly before launch.
CYBERANALYST|網絡分析師|🔐|CY-BER-A-NA-LYST|jobs|The analyst keeps digital school accounts private.
TECHNICIAN|技術員|🔧|TECH-NI-CIAN|jobs|The technician keeps lab microscopes sparkling.
ROBOTICIST|機械人專家|🤖|RO-BO-TI-CIST|jobs|The roboticist tests small rescue robots indoors.
ENVIRONMENTALIST|環保人士|🌱|EN-VI-RON-MEN-TA-LIST|jobs|The environmentalist organises beach clean-ups.
CONSERVATIONIST|保育員|🐢|CON-SER-VA-TIO-NIST|jobs|The conservationist protects wetland birds.
METEOROLOGIST|氣象學家|🌦️|ME-TE-O-RO-LO-GIST|jobs|The meteorologist predicts typhoon paths accurately.
OCEANOGRAPHER|海洋學家|🌊|O-CE-A-NO-GRA-PHER|jobs|The oceanographer monitors harbour water clarity.
ENTREPRENEUR|創業家|🚀|EN-TRE-PRE-NEUR|jobs|The entrepreneur turns small crafts into a shop.
VOLUNTEER|義工|💛|VO-LUN-TEER|jobs|Each weekend volunteer reads stories to elders.
MENTOR|導師|🧭|MEN-TOR|jobs|A patient mentor encourages creative problem-solving.
APPRENTICE|學徒|🛠️|AP-PREN-TICE|jobs|The young apprentice learns careful wood carving.
SCULPTOR|雕塑家|🗿|SCULP-TOR|jobs|The sculptor shapes smooth marble animals.
CALLIGRAPHER|書法家|🖌️|CAL-LI-GRA-PHER|jobs|The calligrapher paints graceful ink brushstrokes.
ORANGUTAN|紅毛猩猩|🦧|O-RAN-GU-TAN|animals|The gentle orangutan weaves leafy treetop nests.
RHINOCEROS|犀牛|🦏|RHI-NO-CE-ROS|animals|The endangered rhinoceros needs safe parks.
HIPPOPOTAMUS|河馬|🦛|HIP-PO-PO-TA-MUS|animals|The hippopotamus stays cool inside river pools.
CHIMPANZEE|黑猩猩|🐒|CHIM-PAN-ZEE|animals|The intelligent chimpanzee crafts twig tools.
SALAMANDER|蠑螈|🦎|SA-LA-MAN-DER|animals|The rare salamander thrives in clean streams.
PLATYPUS|鴨嘴獸|🦆|PLA-TY-PUS|animals|The unique platypus swims effortlessly underwater.
ARMADILLO|犰狳|🦔|AR-MA-DIL-LO|animals|The armadillo wears protective bony armour plates.
PORCUPINE|豪豬|🦔|POR-CU-PINE|animals|The porcupine raises sharp quills when startled.
ANTEATER|食蟻獸|🐜|ANT-EA-TER|animals|The anteater uses its long sticky tongue.
CHINCHILLA|龍貓|🐭|CHIN-CHIL-LA|animals|The velvety chinchilla enjoys soft dust baths.
FLAMINGO|火鶴|🦩|FLA-MIN-GO|animals|Hundreds of flamingos gather along shallow lakes.
ALBATROSS|信天翁|🕊️|AL-BA-TROSS|animals|The graceful albatross glides across vast oceans.
KINGFISHER|翠鳥|🐦|KING-FI-SHER|animals|The emerald kingfisher dives swiftly for fish.
WOODPECKER|啄木鳥|🐦|WOOD-PEC-KER|animals|The woodpecker taps rhythms into dead tree trunks.
HUMMINGBIRD|蜂鳥|🐦|HUM-MING-BIRD|animals|The tiny hummingbird hovers beside bright blossoms.
PELICAN|鵜鶘|🦢|PE-LI-CAN|animals|The pelican scoops fish into its large pouch.
HERON|蒼鷺|🦩|HE-RON|animals|The patient heron stands motionless in marshes.
MANTIS|螳螂|🦗|MAN-TIS|animals|The praying mantis camouflages inside green bushes.
SCORPION|蠍子|🦂|SCOR-PI-ON|animals|The desert scorpion hides beneath cool stones.
TARANTULA|狼蛛|🕷️|TA-RAN-TU-LA|animals|The hairy tarantula moves cautiously at dusk.
CENTIPEDE|蜈蚣|🐛|CEN-TI-PEDE|animals|The swift centipede scurries under damp logs.
BARNACLE|藤壺|🐚|BAR-NA-CLE|animals|Clustered barnacles cling tightly to coastal rocks.
ANEMONE|海葵|🪸|A-NE-MO-NE|animals|Clownfish shelter safely among soft sea anemones.
NARWHAL|獨角鯨|🐳|NAR-WHAL|animals|The Arctic narwhal owns a spiral ivory tusk.
BELUGA|白鯨|🐋|BE-LU-GA|animals|The snowy beluga sings cheerful underwater clicks.
MANATEE|海牛|🦭|MA-NA-TEE|animals|The gentle manatee grazes on coastal seagrass.
DOLPHIN|中華白海豚|🐬|DOL-PHIN|animals|Pink dolphins swim near Lantau coastal waters.
MACKEREL|鯖魚|🐟|MAC-KE-REL|animals|Silver mackerel travel swiftly in large schools.
STURGEON|鱘魚|🐟|STUR-GEON|animals|Ancient sturgeons live inside deep cold rivers.
BARRACUDA|梭魚|🐟|BAR-RA-CU-DA|animals|The slender barracuda darts through coral gaps.
TORTOISE|陸龜|🐢|TOR-TOISE|animals|The ancient tortoise strolls slowly across meadows.
TERRAPIN|水龜|🐢|TER-RA-PIN|animals|Freshwater terrapins bask warmly on pond stones.
MONITOR|巨蜥|🦎|MO-NI-TOR|animals|The monitor lizard warms up in morning sunlight.
VIPER|毒蛇|🐍|VI-PER|animals|Hikers keep respectful distance near wild vipers.
PYTHON|蟒蛇|🐍|PY-THON|animals|The patterned python curls quietly around roots.
PUFFIN|海鸚|🐧|PUF-FIN|animals|Colourful puffins nest on breezy sea cliffs.
MACAW|金剛鸚鵡|🦜|MA-CAW|animals|The bright scarlet macaw echoes jungle sounds.
TOUCAN|巨嘴鳥|🦜|TOU-CAN|animals|The cheerful toucan balances its curved beak.
COCKATOO|葵花鳳頭鸚鵡|🦜|COCK-A-TOO|animals|The snowy cockatoo lifts its yellow crest.
LEMUR|狐猴|🐒|LE-MUR|animals|Ring-tailed lemurs sunbathe together every dawn.
OKAPI|㺢㹢狓|🦒|O-KA-PI|animals|The shy okapi hides inside dense leafy forests.
TAPIR|貘|🦛|TA-PIR|animals|The gentle tapir explores damp jungle paths.
PANGOLIN|穿山甲|🦔|PAN-GO-LIN|animals|The scaled pangolin rolls into a protective ball.
MONGOOSE|貓鼬|🦦|MON-GOOSE|animals|The alert mongoose scans the tall grass closely.
WOLVERINE|狼獾|🐺|WOL-VE-RINE|animals|The tough wolverine walks easily over deep snow.
REINDEER|馴鹿|🦌|REIN-DEER|animals|Herders travel smoothly beside sturdy reindeer.
CARIBOU|北美馴鹿|🦌|CA-RI-BOU|animals|Wild caribou migrate north every bright spring.
GAZELLE|羚羊|🦌|GA-ZELLE|animals|The nimble gazelle leaps cleanly across rocks.
ANTELOPE|叉角羚|🦌|AN-TE-LOPE|animals|Graceful antelopes sprint across open savannah.
IBEX|野生山羊|🐐|I-BEX|animals|The agile ibex balances on steep cliff ledges.
INGREDIENT|食材|🥕|IN-GRE-DI-ENT|food|Measure each baking ingredient carefully first.
NUTRITION|營養|🥗|NU-TRI-TION|food|Whole grains provide steady lasting nutrition.
VITAMIN|維他命|🍊|VI-TA-MIN|food|Fresh citrus fruits supply plenty of vitamin C.
PROTEIN|蛋白質|🥚|PRO-TEIN|food|Beans, fish, and eggs offer helpful protein.
CARBOHYDRATE|碳水化合物|🍚|CAR-BO-HY-DRATE|food|Rice supplies slow energy from carbohydrates.
ANTIOXIDANT|抗氧化物|🫐|AN-TI-O-XI-DANT|food|Dark berries carry natural plant antioxidants.
CINNAMON|肉桂|🪵|CIN-NA-MON|food|Warm cinnamon scents our homemade apple pie.
TURMERIC|薑黃|🍛|TUR-ME-RIC|food|Golden turmeric colours traditional rice dishes.
ROSEMARY|迷迭香|🌿|ROSE-MA-RY|food|Fragrant rosemary pairs wonderfully with potatoes.
CORIANDER|芫荽|🌿|CO-RI-AN-DER|food|Fresh coriander brightens warm noodle bowls.
BASIL|羅勒|🌿|BA-SIL|food|Crushed basil crowns our homemade tomato sauce.
OREGANO|牛至草|🌿|O-RE-GA-NO|food|Sprinkle dried oregano over crisp pizza crusts.
VANILLA|雲呢拿|🍦|VA-NIL-LA|food|Sweet vanilla aroma fills the bakery hallway.
CARDAMOM|豆蔻|🫚|CAR-DA-MOM|food|Spiced cardamom warms fragrant tea blends.
SAFFRON|番紅花|🌾|SAF-FRON|food|Precious saffron turns rice bright sunlit gold.
ASPARAGUS|蘆筍|🥬|AS-PA-RA-GUS|food|Tender green asparagus snaps cleanly when fresh.
ARTICHOKE|洋薊|🥬|AR-TI-CHOKE|food|Steamed artichoke leaves peel gently one by one.
AUBERGINE|茄子|🍆|AU-BER-GINE|food|Roasted aubergine tastes silky with garlic oil.
ZUCCHINI|翠玉瓜|🥒|ZUC-CHI-NI|food|Sliced zucchini grills golden in five minutes.
CAULIFLOWER|椰菜花|🥦|CAU-LI-FLOW-ER|food|Crunchy cauliflower tastes great lightly roasted.
BEETROOT|紅菜頭|🍠|BEET-ROOT|food|Earthy beetroot colours healthy smoothies bright pink.
RADISH|白蘿蔔|🥕|RA-DISH|food|Crisp white radish sweetens winter clear soup.
CELERY|西芹|🥬|CE-LE-RY|food|Crunchy celery sticks suit cool yogurt dips.
PARSLEY|歐芹|🌿|PARS-LEY|food|Chopped parsley tops steaming seafood chowder.
POMEGRANATE|石榴|🍎|PO-ME-GRA-NATE|food|Ruby pomegranate seeds pop sweetly in salads.
RASPBERRY|覆盆子|🍓|RASP-BER-RY|food|Tart raspberries balance creamy white chocolate.
BLACKBERRY|黑莓|🫐|BLACK-BER-RY|food|Juicy blackberries stain tiny fingers purple.
CRANBERRY|小紅莓|🍒|CRAN-BER-RY|food|Dried cranberries add chewiness to oat cookies.
NECTARINE|油桃|🍑|NEC-TA-RINE|food|Smooth nectarines smell glorious in late summer.
TANGERINE|柑橘|🍊|TAN-GE-RINE|food|Sweet tangerines decorate festive Lunar tables.
GRAPEFRUIT|西柚|🍊|GRAPE-FRUIT|food|Chilled grapefruit wakes up sleepy mornings.
PERSIMMON|柿子|🍅|PER-SIM-MON|food|Autumn persimmons glow like tiny lanterns.
DRAGONFRUIT|火龍果|🐉|DRA-GON-FRUIT|food|Speckled dragonfruit refreshes hot afternoons.
PASSIONFRUIT|熱情果|🥭|PAS-SION-FRUIT|food|Tangy passionfruit brightens cool iced tea.
STARFRUIT|楊桃|⭐|STAR-FRUIT|food|Sliced starfruit forms tidy golden stars.
MACADAMIA|夏威夷果仁|🥜|MA-CA-DA-MIA|food|Buttery macadamias crunch lightly in biscuits.
PISTACHIO|開心果|🥜|PIS-TA-CHIO|food|Green pistachio gelato tastes rich and nutty.
HAZELNUT|榛子|🌰|HA-ZEL-NUT|food|Roasted hazelnut spreads smoothly over toast.
CHESTNUT|栗子|🌰|CHES-TNUT|food|Hot roasted chestnuts warm wintry streets.
CROISSANT|牛角包|🥐|CROIS-SANT|food|Flaky golden croissants shatter delicately.
BAGUETTE|法包|🥖|BA-GUETTE|food|Crusty baguette slices soak up warm broth.
LASAGNE|千層麵|🍝|LA-SA-GNE|food|Baked lasagne layers cheese, herbs, and sauce.
RISOTTO|意大利燉飯|🍛|RI-SOT-TO|food|Creamy mushroom risotto demands patient stirring.
CHOWDER|周打濃湯|🍲|CHOW-DER|food|Warm clam chowder comforts rainy evenings.
GAZPACHO|冷湯|🍅|GAZ-PA-CHO|food|Chilled tomato soup refreshes hot picnics.
TORTILLA|墨西哥捲餅|🌯|TOR-TIL-LA|food|Roll fresh beans inside a warm tortilla wrap.
HUMMUS|鷹嘴豆泥|🥣|HUM-MUS|food|Smooth chickpea hummus pairs with carrot sticks.
SORBET|雪葩|🍨|SOR-BET|food|Lemon sorbet melts cool and tangy on tongues.
MARZIPAN|杏仁糖霜|🍰|MAR-ZI-PAN|food|Bakers mould sweet marzipan into tiny fruits.
FERMENT|發酵|🫙|FER-MENT|food|Careful bakers let sourdough dough ferment slowly.
LOCOMOTIVE|火車頭|🚂|LO-CO-MO-TIVE|transport|The restored locomotive chugged past cheering crowds.
FUNICULAR|山頂纜車|🚡|FU-NI-CU-LAR|transport|The Peak funicular climbs steeply above rooftops.
CATAMARAN|雙體船|⛴️|CA-TA-MA-RAN|transport|The swift catamaran cuts smoothly across swells.
HOVERCRAFT|氣墊船|🛥️|HO-VER-CRAFT|transport|The hovercraft glides effortlessly over sand and sea.
MONORAIL|單軌列車|🚝|MO-NO-RAIL|transport|The elevated monorail loops cleanly round parks.
STREETCAR|路面電車|🚊|STREET-CAR|transport|Vintage streetcars clatter cheerfully through town.
GLIDER|滑翔機|🪂|GLI-DER|transport|The silent glider rides rising thermal currents.
AIRSHIP|飛船|🎈|AIR-SHIP|transport|Giant airships once drifted calmly across oceans.
PARACHUTE|降落傘|🪂|PA-RA-CHUTE|transport|The bright parachute floated safely to grass.
SPACECRAFT|太空船|🚀|SPACE-CRAFT|transport|The spacecraft entered stable orbit smoothly.
SATELLITE|人造衛星|🛰️|SA-TEL-LITE|transport|Weather satellites photograph swirling typhoons.
CONVEYOR|輸送帶|🧳|CON-VEY-OR|transport|Suitcases circle slowly on the arrival conveyor.
NAVIGATION|導航|🧭|NA-VI-GA-TION|transport|Clear navigation helps captains avoid shallow reefs.
DESTINATION|目的地|📍|DES-TI-NA-TION|transport|Confirm your destination before boarding trains.
ITINERARY|行程表|📋|I-TI-NE-RA-RY|transport|Our family itinerary balances rest and sightseeing.
EXPEDITION|遠征|🥾|EX-PE-DI-TION|transport|The polar expedition recorded wind speeds daily.
VOYAGE|航行|🚢|VOY-AGE|transport|Early explorers faced stormy sea voyages bravely.
COMMUTE|通勤|🚇|COM-MUTE|transport|A clean metro commute lowers street pollution.
PEDESTRIAN|行人|🚶|PE-DES-TRI-AN|transport|Elevated walkways keep every pedestrian safe.
INTERCHANGE|轉車站|🔄|IN-TER-CHANGE|transport|Follow blue signs to the rail interchange.
INTERSECTION|十字路口|🚦|IN-TER-SEC-TION|transport|Look carefully across wide intersections first.
OVERPASS|天橋|🌉|O-VER-PASS|transport|The shaded overpass spans busy coastal lanes.
VIADUCT|高架橋|🌉|VI-A-DUCT|transport|Tall stone viaduct arches carry express trains.
ROUNDABOUT|迴旋處|🔄|ROUND-A-BOUT|transport|Drivers yield politely entering a roundabout.
TURBULENCE|氣流|✈️|TUR-BU-LENCE|transport|Fasten seatbelts steadily during light turbulence.
ALTITUDE|海拔高度|⛰️|AL-TI-TUDE|transport|Air feels cooler at higher mountain altitude.
VELOCITY|速度|💨|VE-LO-CI-TY|transport|Wind velocity increases quickly near storms.
PROPULSION|推進系統|🚀|PRO-PUL-SION|transport|Electric propulsion runs cleaner and quieter.
COCKPIT|駕駛艙|🛫|COCK-PIT|transport|Pilots inspect every gauge inside the cockpit.
FUSELAGE|機身|✈️|FU-SE-LAGE|transport|Engineers examine the smooth aircraft fuselage.
PROPELLER|螺旋槳|🛩️|PRO-PEL-LER|transport|Spinning propellers push boats forward steadily.
STARBOARD|右舷|⛵|STAR-BOARD|transport|Bright islands appear off the starboard side.
PORTFOLIO|船隊|🚢|PORT-FO-LI-O|transport|Harbour planners balance their vessel schedule.
MOORING|停泊處|⚓|MOO-RING|transport|Secure lines neatly around the iron mooring.
LIGHTHOUSE|燈塔|🚨|LIGHT-HOUSE|transport|The coastal lighthouse warns boats of fog.
BUOY|浮標|🔴|BU-OY|transport|A bobbing red buoy marks safe deep channels.
CARRIAGEWAY|行車線|🛣️|CAR-RIAGE-WAY|transport|Stay focused while crossing any carriageway.
EMBANKMENT|堤岸|🌊|EM-BANK-MENT|transport|Stone embankments protect coastal pathways.
TERMINAL|客運大樓|🛫|TER-MI-NAL|transport|Shuttle buses link Terminal One and Two.
CUSTOMS|海關|🛂|CUS-TOMS|transport|Travellers declare fresh fruit politely at customs.
IMMIGRATION|出入境|🛂|IM-MI-GRA-TION|transport|Keep your passport handy near immigration.
BOARDING|登機|🎫|BOAR-DING|transport|Show your boarding pass quietly at Gate Six.
RESERVATION|預約|📅|RE-SER-VA-TION|transport|Mum confirmed our ferry reservation online.
SCHEDULE|時間表|⏱️|SCHE-DULE|transport|Frequent buses follow a reliable schedule.
TRANSIT|轉乘|🚉|TRAN-SIT|transport|Public transit helps cities breathe cleanly.
LOGISTICS|物流|📦|LO-GIS-TICS|transport|Smart logistics deliver groceries without waste.
ODOMETER|里程表|🚘|O-DO-ME-TER|transport|The odometer tracks how far cars travel.
SPEEDOMETER|速度計|🚘|SPEE-DO-ME-TER|transport|Drivers glance calmly at the speedometer.
EMISSIONS|排放|🌿|E-MIS-SIONS|transport|Electric ferries cut harmful harbour emissions.
EFFICIENCY|效率|⚡|EF-FI-CIEN-CY|transport|Aerodynamic shapes boost fuel efficiency.
CURRICULUM|課程|📚|CUR-RI-CU-LUM|school|Our curriculum blends art, maths, and kindness.
ASSIGNMENT|功課作業|📝|AS-SIGN-MENT|school|Submit your neatly typed assignment on Monday.
ASSESSMENT|評估|📊|AS-SESS-MENT|school|Regular self-assessment shows steady progress.
CERTIFICATE|證書|📜|CER-TI-FI-CATE|school|Leo received a reading champion certificate.
SCHOLARSHIP|獎學金|🎓|SCHO-LAR-SHIP|school|Her effort earned a music summer scholarship.
PRESENTATION|演講報告|🎤|PRE-SEN-TA-TION|school|Speak slowly and clearly during presentations.
EXPERIMENT|實驗|🧪|EX-PE-RI-MENT|school|Record every temperature change in experiments.
HYPOTHESIS|假設|💡|HY-PO-THE-SIS|school|Test your science hypothesis fairly twice.
OBSERVATION|觀察|🔍|OB-SER-VA-TION|school|Careful observation helps young scientists learn.
CONCLUSION|結論|✅|CON-CLU-SION|school|Write a short conclusion backed by evidence.
MICROSCOPY|顯微鏡學|🔬|MI-CROS-CO-PY|school|Cell details appear sharply under microscopy.
TELESCOPE|望遠鏡|🔭|TE-LES-COPE|school|Jupiter's stripes gleam through the telescope.
PROTRACTOR|量角器|📐|PRO-TRAC-TOR|school|Measure sixty degrees accurately with protractors.
SYLLABUS|教學大綱|📋|SYL-LA-BUS|school|Check the autumn syllabus for reading goals.
LITERATURE|文學|📖|LI-TE-RA-TURE|school|Classic literature inspires deep imagination.
VOCABULARY|詞彙|🔤|VO-CA-BU-LA-RY|school|Storybooks build natural English vocabulary.
PRONUNCIATION|發音|🗣️|PRO-NUN-CI-A-TION|school|Audio tips polish natural pronunciation.
PUNCTUATION|標點符號|✏️|PUNC-TU-A-TION|school|Clear punctuation gives sentences tidy rhythm.
PARAGRAPH|段落|📄|PA-RA-GRAPH|school|Begin every new idea in a fresh paragraph.
COMPOSITION|作文|✍️|COM-PO-SI-TION|school|Plan three key points before composition.
BIOGRAPHY|傳記|📘|BI-O-GRA-PHY|school|We enjoyed reading a scientist biography.
ENCYCLOPAEDIA|百科全書|📚|EN-CY-CLO-PAE-DIA|school|Look up dolphin facts in the encyclopaedia.
ATLAS|地圖集|🗺️|AT-LAS|school|Our colourful atlas shows ocean trenches.
THESAURUS|同義詞典|📕|THE-SAU-RUS|school|A thesaurus suggests lively fresh adjectives.
REFERENCE|參考資料|🔎|RE-FE-RENCE|school|List every book reference neatly below.
DISCUSSION|討論|💬|DIS-CUS-SION|school|Respectful discussion welcomes diverse ideas.
DEBATE|辯論|🎙️|DE-BATE|school|Our debate team argued thoughtfully and calmly.
COLLABORATION|合作|🤝|COL-LA-BO-RA-TION|school|Team collaboration finishes big posters swiftly.
CREATIVITY|創意|✨|CRE-A-TI-VI-TY|school|Yarn craft sparks joyful daily creativity.
CURIOSITY|好奇心|🌟|CU-RI-O-SI-TY|school|Healthy curiosity powers lifelong discovery.
DISCIPLINE|紀律|⏱️|DIS-CI-PLINE|school|Gentle discipline turns dreams into habits.
PERSEVERANCE|毅力|💪|PER-SE-VE-RANCE|school|Quiet perseverance solves tricky puzzles.
AUDITORIUM|禮堂|🎭|AU-DI-TO-RI-UM|school|Soft lights dimmed across the auditorium.
GYMNASIUM|體育館|🏀|GYM-NA-SI-UM|school|Basketball echoed warmly in the gymnasium.
LABORATORY|實驗室|🔬|LA-BO-RA-TO-RY|school|Clean glassware sparkles inside the laboratory.
DORMITORY|宿舍|🛏️|DOR-MI-TO-RY|school|Campers laughed softly in the dormitory.
CAFETERIA|餐廳|🍱|CA-FE-TE-RI-A|school|Balanced salads brighten up the cafeteria.
GRADUATION|畢業典禮|🎓|GRA-DU-A-TION|school|Proud families cheered at graduation day.
SEMESTER|學期|📅|SE-MES-TER|school|New art clubs open every spring semester.
ACHIEVEMENT|成就|🏆|A-CHIEVE-MENT|school|Celebrate every small daily achievement.
ATTENDANCE|出席率|✅|AT-TEN-DANCE|school|Steady attendance keeps learning flowing well.
PARTICIPATION|參與度|🙋|PAR-TI-CI-PA-TION|school|Active participation makes lessons livelier.
REFLECTION|反思|🪞|RE-FLEC-TION|school|Short reflection helps improve next drafts.
STRATEGY|策略|♟️|STRA-TE-GY|school|Plan a calm strategy before timed quizzes.
ANALYSIS|分析|📊|A-NA-LY-SIS|school|Clear analysis spots hidden reading clues.
EVALUATION|評核|📝|E-VA-LU-A-TION|school|Helpful evaluation praises effort and growth.
TRANSLATION|翻譯|🌐|TRANS-LA-TION|school|Natural translation honours both languages.
EXHIBITION|展覽|🖼️|EX-HI-BI-TION|school|Our felt planets star in the school exhibition.
REHEARSAL|彩排|🎬|RE-HEAR-SAL|school|Dress rehearsal ran smoothly before showtime.
COMPETITION|競賽|🏅|COM-PE-TI-TION|school|Kind sportsmanship shines in competitions.
ACCESSORY|配飾|💍|AC-CES-SO-RY|clothes|A knitted star pin is my favourite accessory.
EMBROIDERY|刺繡|🪡|EM-BROI-DE-RY|clothes|Tiny flower embroidery decorates her pocket.
CASHMERE|羊絨|🧶|CASH-MERE|clothes|Soft cashmere keeps travellers wonderfully warm.
CORDUROY|燈芯絨|👖|COR-DU-ROY|clothes|Brown corduroy trousers feel sturdy and retro.
WATERPROOF|防水|☔|WA-TER-PROOF|clothes|Choose a waterproof shell for rainy hikes.
BREATHABLE|透氣|💨|BREA-THA-BLE|clothes|Light breathable mesh prevents overheating.
ELASTIC|彈性|🧦|E-LAS-TIC|clothes|Gentle elastic holds warm cuffs in place.
TAILORED|剪裁合身|👔|TAI-LORED|clothes|A neatly tailored blazer looks sharp onstage.
SLEEVELESS|無袖|🎽|SLEEVE-LESS|clothes|Sleeveless linen vests suit sunny June days.
TURTLENECK|樽領毛衣|🧶|TUR-TLE-NECK|clothes|A cream turtleneck hugs the neck cosily.
WINDBREAKER|風褸|🧥|WIND-BREA-KER|clothes|Pack a light windbreaker near coastal trails.
PARKA|厚棉外套|🧥|PAR-KA|clothes|His lined parka blocks chilly northern gusts.
TRENCHCOAT|乾濕褸|🧥|TRENCH-COAT|clothes|She fastens a classic beige trenchcoat neatly.
ESPADRILLE|草編鞋|🥿|ES-PA-DRILLE|clothes|Woven espadrilles suit breezy island walks.
MOCCASIN|鹿皮鞋|👞|MOC-CA-SIN|clothes|Soft stitched moccasins bend easily underfoot.
SCARFKNIT|針織圍巾|🧣|SCARF-KNIT|clothes|A chunky knit scarf frames smiling cheeks.
NECKERCHIEF|領巾|🧣|NEC-KER-CHIEF|clothes|Scouts tie bright neckerchiefs neatly before hikes.
CUFFLINK|袖扣|✨|CUFF-LINK|clothes|Silver cufflinks sparkle beneath suit jackets.
BROOCH|胸針|🌸|BR-OOCH|clothes|Grandma treasures a vintage pearl brooch.
MEDALLION|吊墜|🏅|ME-DAL-LI-ON|clothes|A brass medallion hangs from braided yarn.
PENDANT|墜飾|💎|PEN-DANT|clothes|The glass pendant reflects sunlit rainbows.
SUNVISOR|遮陽帽|🧢|SUN-VI-SOR|clothes|Tennis players wear light white sunvisors.
BERET|貝雷帽|🎩|BE-RET|clothes|The cheerful painter wears a wool beret.
FEDORA|呢帽|🎩|FE-DO-RA|clothes|A neat straw fedora shields the bright noon sun.
GIRDLE|腰帶|🎀|GIR-DLE|clothes|Tie the braided cord softly around the robe.
SASH|綬帶|🎗️|S-ASH|clothes|Graduates wear bright golden honour sashes.
LANYARD|掛繩|🪪|LAN-YARD|clothes|Clip your library card onto a blue lanyard.
EARMUFFS|耳罩|🎧|EAR-MUFFS|clothes|Fluffy earmuffs stop icy breezes completely.
SHOEHORN|鞋拔|👞|SHOE-HORN|clothes|Use a smooth shoehorn so heels never bend.
HEMLINE|裙邊|👗|HEM-LINE|clothes|She adds scalloped lace along the hemline.
PATCHWORK|拼布|🧵|PATCH-WORK|clothes|A colourful patchwork quilt brightens our bed.
KNITWEAR|針織品|🧶|KNIT-WEAR|clothes|Air out soft wool knitwear flat after washing.
SYNTHETIC|合成纖維|🧪|SYN-THE-TIC|clothes|Recycle synthetic bottles into cosy fleece.
ORGANIC|有機棉|🌱|OR-GA-NIC|clothes|Soft organic cotton feels kind on skin.
VINTAGE|復古|🕰️|VIN-TAGE|clothes|She discovers vintage buttons in craft shops.
PATTERNED|花紋|🎨|PAT-TERNED|clothes|Brightly patterned socks bring instant smiles.
TAILORING|裁縫工藝|✂️|TAI-LO-RING|clothes|Neat tailoring helps coats last for decades.
ALTERATION|修改尺寸|🪡|AL-TE-RA-TION|clothes|Simple alteration saves favourite jeans nicely.
SILHOUETTE|輪廓|👗|SIL-HOU-ETTE|clothes|Wide sleeves give the coat a playful silhouette.
GARMENT|衣物|👕|GAR-MENT|clothes|Read every garment care tag before washing.
TEXTILE|紡織品|🧵|TEX-TILE|clothes|Local museums display antique woven textiles.
UPHOLSTERY|布藝套|🛋️|UP-HOL-STE-RY|clothes|Durable upholstery resists playful kitten claws.
TAPESTRY|掛毯|🖼️|TA-PES-TRY|clothes|A hand-woven tapestry warms the library wall.
PLAID|格紋|🧣|PL-AID|clothes|Scottish plaid scarves look festive in winter.
PAISLEY|漩渦紋|🎨|PAIS-LEY|clothes|Tiny paisley prints swirl across the silk tie.
SEQUIN|亮片|✨|SE-QUIN|clothes|Shimmering sequins catch stage spotlights well.
TASSEL|流蘇|🧶|TAS-SEL|clothes|Tie four tiny yarn tassels onto the cushion.
BOBBLE|毛球|🧶|BOB-BLE|clothes|A fluffy bobble crowns every knitted beanie.
POMPOM|絨球|🎀|POM-POM|clothes|Children craft cheerful rainbow wool pompoms.
BUTTONHOLE|鈕門|🔘|BUT-TON-HOLE|clothes|Reinforce each buttonhole with tidy stitches.
CONSERVATORY|溫室|🌿|CON-SER-VA-TO-RY|home|Orchids bloom calmly inside the conservatory.
COURTYARD|庭院|🌳|COURT-YARD|home|Lanterns sway gently above the courtyard.
VERANDAH|陽台|🪴|VE-RAN-DAH|home|Morning tea tastes lovely on the verandah.
CELLAR|地窖|🪜|CEL-LAR|home|Preserves stay cool inside the stone cellar.
PANTRY|儲物室|🫙|PAN-TRY|home|Dry grains stay organised in the pantry.
LAUNDRY|洗衣間|🧺|LAUN-DRY|home|Sort lights from darks inside the laundry room.
CHANDELIER|吊燈|💡|CHAN-DE-LIER|home|Warm bulbs sparkle on the hall chandelier.
RADIATOR|暖氣機|🔥|RA-DI-A-TOR|home|Mittens warm quickly near the low radiator.
THERMOSTAT|恆溫器|🌡️|THER-MO-STAT|home|Set the thermostat mildly to save energy.
VENTILATION|通風|🌬️|VEN-TI-LA-TION|home|Cross ventilation keeps flats fresh naturally.
INSULATION|隔熱層|🏠|IN-SU-LA-TION|home|Good wall insulation keeps rooms quiet and cool.
DEHUMIDIFIER|抽濕機|💧|DE-HU-MI-DI-FIER|home|Run the dehumidifier during damp spring weeks.
PURIFIER|空氣淨化機|🍃|PU-RI-FIER|home|The quiet purifier filters tiny dust specks.
MICROWAVE|微波爐|🍲|MI-CRO-WAVE|home|Reheat leftovers gently in the microwave.
REFRIGERATOR|雪櫃|🧊|RE-FRI-GE-RA-TOR|home|Organise fruit drawers inside the refrigerator.
COLANDER|瀝水籃|🍝|CO-LAN-DER|home|Drain hot spaghetti safely inside a colander.
CASSEROLE|砂鍋|🍲|CAS-SE-ROLE|home|A bubbling casserole warms chilly Sundays.
WHISK|打蛋器|🥣|WH-ISK|home|Whisk eggs and milk briskly until smooth.
THERMOS|保溫壺|🫖|THER-MOS|home|Pack warm ginger tea inside a steel thermos.
PORCELAIN|陶瓷|🏺|POR-CE-LAIN|home|Handle delicate porcelain teacups gently.
CERAMIC|陶器|🥣|CE-RA-MIC|home|Hand-painted ceramic mugs feel wonderfully unique.
MAHOGANY|桃花心木|🪑|MA-HO-GA-NY|home|Old mahogany shelves gleam richly after polishing.
LAMINATE|複合地板|🏠|LA-MI-NATE|home|Smooth laminate floors wipe tidy in seconds.
BOOKENDS|書擋|📚|BOOK-ENDS|home|Two felt bears serve as charming bookends.
OTTOMAN|腳踏凳|🛋️|OT-TO-MAN|home|Store extra yarn blankets inside the ottoman.
HEADBOARD|床頭板|🛏️|HEAD-BOARD|home|Padded headboards feel cosy for bedtime reading.
NIGHTSTAND|床頭櫃|⏰|NIGHT-STAND|home|Keep your alarm clock safe on the nightstand.
SIDEBOARD|餐邊櫃|🗄️|SIDE-BOARD|home|Fold clean linen napkins inside the sideboard.
CORNICE|飾線|🏛️|COR-NICE|home|Simple white cornices frame the bright ceiling.
BANISTER|扶手|🪜|BA-NIS-TER|home|Polish the smooth wooden banister gently.
THRESHOLD|門檻|🚪|THRES-HOLD|home|Step lightly over the painted doorway threshold.
AWNING|遮陽篷|☂️|AW-NING|home|A striped awning shades the balcony plants.
TRELLIS|花架|🌿|TREL-LIS|home|Climbing jasmine twists up the wooden trellis.
COMPOSTER|堆肥箱|🌱|COM-POS-TER|home|Fruit peels enrich soil inside the composter.
RAINWATER|雨水桶|💧|RAIN-WA-TER|home|Collect rooftop rainwater to nourish potted herbs.
SKYLIGHT|天窗|☀️|SKY-LIGHT|home|Natural rays stream cheerfully down the skylight.
PARTITION|隔板|🧱|PAR-TI-TION|home|A sliding partition opens up the living space.
CLOAKROOM|衣帽間|🧥|CLOAK-ROOM|home|Guests hang wet coats neatly in the cloakroom.
ALCOVE|凹室|📚|AL-COVE|home|A cushioned alcove makes a magical reading nook.
ORNAMENT|擺設|🏺|OR-NA-MENT|home|Dust small ceramic ornaments using soft brushes.
HEIRLOOM|傳家之寶|🕰️|HEIR-LOOM|home|This woven quilt is a treasured family heirloom.
TAPESTRY|織錦畫|🖼️|TA-PES-TRY|home|Colourful wool tapestry softens hall echoes.
DRAPERY|垂簾|🪟|DRA-PE-RY|home|Thick linen drapery blocks bright midday glare.
BEDSPREAD|床罩|🛌|BED-SPREAD|home|Fold the embroidered bedspread neatly every dawn.
CANDELABRA|燭台|🕯️|CAN-DE-LA-BRA|home|Brass candelabra glow warmly in historic halls.
CROCKERY|瓷器|🍽️|CROC-KE-RY|home|Dry washed crockery carefully before stacking.
LINOLEUM|亞麻油地墊|🏠|LI-NO-LE-UM|home|Durable kitchen flooring cleans up effortlessly.
RECYCLING|回收分類|♻️|RE-CY-CLING|home|Colour-coded bins simplify home recycling daily.
MAINTENANCE|保養|🔧|MAIN-TE-NANCE|home|Gentle maintenance extends every wooden toy's life.
SANCTUARY|安樂窩|🏡|SANC-TU-A-RY|home|A quiet tidy home feels like a warm sanctuary.
GYMNASTICS|體操|🤸|GYM-NAS-TICS|sports|Graceful gymnastics takes balance and steady trust.
ATHLETICS|田徑|🏃|ATH-LE-TICS|sports|Annual athletics day fills the track with joy.
EQUESTRIAN|馬術|🏇|E-QUES-TRI-AN|sports|Riders guide horses calmly in equestrian events.
TRIATHLON|三項鐵人|🏅|TRI-ATH-LON|sports|A triathlon links swimming, cycling, and running.
ORIENTEERING|野外定向|🧭|O-RI-EN-TEE-RING|sports|Teams read contour maps fast during orienteering.
SNOWBOARDING|單板滑雪|🏂|SNOW-BOAR-DING|sports|Soft powder cushions turns while snowboarding.
SKATEBOARDING|滑板運動|🛹|SKATE-BOAR-DING|sports|Protective pads help beginners enjoy skateboarding.
PARAGLIDING|滑翔傘|🪂|PA-RA-GLI-DING|sports|Soaring views thrill flyers while paragliding.
WINDSURFING|滑浪風帆|🏄|WIND-SUR-FING|sports|Steady sea winds drive bright windsurfing sails.
WATERPOLO|水球|🤽|WA-TER-PO-LO|sports|Water polo players tread water steadily all match.
WEIGHTLIFTING|舉重|🏋️|WEIGHT-LIF-TING|sports|Proper form protects backs during weightlifting.
WRESTLING|摔跤|🤼|WREST-LING|sports|Fair rules keep friendly wrestling safe indoors.
LACROSSE|袋棍球|🥍|LA-CROSSE|sports|Players scoop balls smoothly in lacrosse nets.
SQUASH|壁球|🎾|SQU-ASH|sports|Quick footwork wins long squash court rallies.
SNOOKER|桌球|🎱|SNOO-KER|sports|Calm precision guides every snooker shot gently.
BILLIARDS|撞球|🎱|BIL-LI-ARDS|sports|Angles matter wonderfully in friendly billiards.
CROQUET|槌球|🏑|CRO-QUET|sports|Families tap wooden mallets cleanly at croquet.
PENTATHLON|五項全能|🏅|PEN-TATH-LON|sports|Modern pentathlon blends five classic disciplines.
DECATHLON|十項全能|🏆|DE-CATH-LON|sports|The decathlon tests speed, leaps, and throws.
SPORTSMANSHIP|體育精神|🤝|SPORTS-MAN-SHIP|sports|True sportsmanship cheers opponents' best efforts.
ENDURANCE|持久力|💪|EN-DU-RANCE|sports|Gradual jogging builds joyful running endurance.
AGILITY|敏捷度|⚡|A-GI-LI-TY|sports|Ladder drills sharpen quick court agility.
FLEXIBILITY|柔軟度|🧘|FLEX-I-BI-LI-TY|sports|Warm stretching protects joint flexibility well.
COORDINATION|協調性|🎯|CO-OR-DI-NA-TION|sports|Juggling yarn balls boosts hand-eye coordination.
STRATEGY|戰術|♟️|STRA-TE-GY|sports|Thoughtful strategy helps smaller teams succeed.
MOMENTUM|動勢|💨|MO-MEN-TUM|sports|Steady passing builds unstoppable team momentum.
QUALIFIER|外圍賽|🏁|QUA-LI-FI-ER|sports|Excited schools compete in the regional qualifier.
CHAMPIONSHIP|冠軍賽|🏆|CHAM-PI-ON-SHIP|sports|Our junior swimmers reached the championship.
SEMIFINAL|準決賽|🥈|SE-MI-FI-NAL|sports|Calm breathing steadied our team in semifinals.
OPPONENT|對手|🤝|OP-PO-NENT|sports|Thank every opponent warmly after the match.
SPECTATOR|觀眾|👏|SPEC-TA-TOR|sports|Respectful spectators applaud great plays loudly.
SCOREBOARD|計分板|🔢|SCORE-BOARD|sports|Bright numbers flashed across the scoreboard.
PENALTY|罰球|⚽|PE-NAL-TY|sports|The calm striker tucked the penalty inside.
OVERTIME|加時賽|⏱️|O-VER-TIME|sports|Close games stretch excitedly into overtime.
SUBSTITUTE|後備球員|👕|SUB-STI-TUTE|sports|Every substitute cheers loudly from the bench.
TACTICAL|戰術性|📋|TAC-TI-CAL|sports|A clever tactical switch flipped the match.
EXHAUSTION|疲憊|😮‍💨|EX-HAUS-TION|sports|Rest and hydration prevent heat exhaustion.
HYDRATION|補充水分|💧|HY-DRA-TION|sports|Proper hydration powers every sunny tournament.
RECOVERY|復原|🛌|RE-CO-VE-RY|sports|Sound sleep speeds up muscle recovery fast.
PHYSIQUE|體格|💪|PHY-SIQUE|sports|Balanced meals nurture a healthy physique.
COMPETITOR|參賽者|🎽|COM-PE-TI-TOR|sports|Every competitor signed the fair-play pledge.
VELODROME|單車場館|🚴|VE-LO-DROME|sports|Wooden curves bank sharply inside the velodrome.
PAVILION|看台亭|🏟️|PA-VI-LI-ON|sports|Families watched comfortably from the pavilion.
TRAMPOLINE|彈床|🤸|TRAM-PO-LINE|sports|Safe nets surround our outdoor trampoline.
SLACKLINE|走扁帶|⚖️|SLACK-LINE|sports|Focus on one still point along the slackline.
BOBSLEIGH|雪車|🛷|BOB-SLEIGH|sports|Sleek teams glide fast down icy bobsleigh tracks.
CURLING|冰壺|🥌|CUR-LING|sports|Teammates sweep ice smoothly during curling.
BIATHLON|冬季兩項|⛷️|BI-ATH-LON|sports|Focus shifts fast in snowy biathlon races.
TRIATHLETE|鐵人選手|🏃|TRI-ATH-LETE|sports|Every triathlete trains patiently across seasons.
CIRCULATION|血液循環|💓|CIR-CU-LA-TION|body|Brisk walking boosts healthy blood circulation.
DIGESTION|消化系統|🍎|DI-GES-TION|body|Chewing slowly supports gentle smooth digestion.
IMMUNITY|免疫力|🛡️|IM-MU-NI-TY|body|Restful sleep strengthens natural body immunity.
METABOLISM|新陳代謝|⚡|ME-TA-BO-LISM|body|Morning meals wake up gentle metabolism.
RESPIRATION|呼吸作用|🫁|RES-PI-RA-TION|body|Calm deep respiration relaxes tense muscles.
CARTILAGE|軟骨|🦴|CAR-TI-LAGE|body|Smooth cartilage cushions moving knee joints.
LIGAMENT|韌帶|🦵|LI-GA-MENT|body|Careful warm-ups protect ankle ligaments well.
TENDON|肌腱|💪|TEN-DON|body|Strong tendons link muscles cleanly to bones.
VERTEBRA|脊椎骨|🦴|VER-TE-BRA|body|Each tiny vertebra stacks neatly along the spine.
COLLARBONE|鎖骨|🦴|COL-LAR-BONE|body|Gentle posture keeps collarbones wide and open.
SHOULDERBLADE|肩胛骨|🧍|SHOUL-DER-BLADE|body|Stretch arms back to relax shoulderblades.
DIAPHRAGM|橫膈膜|🫁|DI-A-PHRAGM|body|Singers breathe deeply using their diaphragm.
ARTERY|動脈|❤️|AR-TE-RY|body|Oxygen-rich blood travels smoothly in arteries.
VEIN|靜脈|💧|V-EIN|body|Blue veins guide blood calmly back toward hearts.
CAPILLARY|微絲血管|🩸|CA-PIL-LA-RY|body|Tiny capillaries nourish every fingertip safely.
NEURON|神經元|🧠|NEU-RON|body|Billions of neurons spark whenever you learn.
CEREBRUM|大腦皮層|🧠|CE-RE-BRUM|body|Reading lights up joyful cerebrum pathways.
CEREBELLUM|小腦|🧠|CE-RE-BEL-LUM|body|Your cerebellum guides smooth bike balance.
NERVOUS|神經系統|⚡|NER-VOUS|body|Reflex messages race fast along nervous paths.
PUPIL|瞳孔|👁️|PU-PIL|body|Bright sunshine shrinks your eye pupil smoothly.
CORNEA|角膜|👁️|COR-NE-A|body|A clear cornea focuses light cleanly inside.
RETINA|視網膜|👁️|RE-TI-NA|body|Tiny cells on the retina sense bright colours.
EARDRUM|耳膜|👂|EAR-DRUM|body|Loud noises can strain a delicate eardrum.
ESOPHAGUS|食道|🥤|E-SO-PHA-GUS|body|Water slides swiftly down your smooth esophagus.
INTESTINE|腸道|🍎|IN-TES-TINE|body|Fibre keeps our intestine happy and lively.
LIVER|肝臟|🧬|LI-VER|body|The liver cleans and processes helpful nutrients.
PANCREAS|胰臟|🧬|PAN-CRE-AS|body|Balanced meals care gently for the pancreas.
GLAND|腺體|💧|GL-AND|body|Small glands keep skin soft and balanced.
FOLLICLE|毛囊|💇|FOL-LI-CLE|body|Each hair grows patiently from its follicle.
PORES|毛孔|✨|PO-RES|body|Gentle rinsing keeps facial pores clean.
CUTICLE|角質層|💅|CU-TI-CLE|body|Warm lotion softens dry fingernail cuticles.
ENAMEL|琺瑯質|🦷|E-NA-MEL|body|Hard enamel guards teeth against tiny holes.
CANINE|犬齒|🦷|CA-NINE|body|Pointed canine teeth help chew crisp fruit.
WISDOM|智慧齒|🦷|WIS-DOM|body|Wisdom teeth appear much later during growth.
TONSIL|扁桃腺|🧣|TON-SIL|body|Warm tea eases slightly swollen tonsils.
LARYNX|喉部|🗣️|LA-RYNX|body|Your larynx vibrates softly to shape songs.
PHARYNX|咽部|🫁|PHA-RYNX|body|Air flows smoothly through the clean pharynx.
TRACHEA|氣管|🫁|TRA-CHEA|body|Rings keep your windpipe trachea open wide.
BRONCHUS|支氣管|🫁|BRON-CHUS|body|Air branches nicely down every tiny bronchus.
ALVEOLI|肺泡|🫁|AL-VE-O-LI|body|Tiny alveoli swap oxygen into fresh blood.
REFLEX|反射動作|⚡|RE-FLEX|body|Pulling back from heat is a helpful reflex.
STAMINA|體能耐力|💪|STA-MI-NA|body|Regular rest sustains joyful growing stamina.
SENSATION|感覺|✨|SEN-SA-TION|body|Soft yarn creates a comforting warm sensation.
APPETITE|食慾|🍽️|AP-PE-TITE|body|Outdoor play builds a healthy hearty appetite.
FATIGUE|倦意|🥱|FA-TIGUE|body|Early lights-out melts away school fatigue.
HYDRATED|水分充足|💧|HY-DRA-TED|body|Clear water keeps energetic learners hydrated.
COORDINATE|協調|🤝|CO-OR-DI-NATE|body|Eyes and fingers coordinate neatly when typing.
ALIGNMENT|排列姿勢|🧍|A-LIGN-MENT|body|Neutral neck alignment protects reading comfort.
WELLBEING|身心健康|🌱|WELL-BE-ING|body|Kind friendships brighten daily wellbeing.
VITALITY|活力|✨|VI-TA-LI-TY|body|Laughter and sunshine spark youthful vitality.
ATMOSPHERE|大氣層|🌍|AT-MOS-PHERE|weather|Our gentle atmosphere shields Earth from meteors.
STRATOSPHERE|平流層|✈️|STRA-TO-SPHERE|weather|High clouds drift below the calm stratosphere.
PRECIPITATION|降水|🌧️|PRE-CI-PI-TA-TION|weather|Rain, sleet, and snow are all precipitation.
CONDENSATION|凝結|💧|CON-DEN-SA-TION|weather|Cool glass collects morning condensation drops.
EVAPORATION|蒸發|☀️|E-VA-PO-RA-TION|weather|Warm sunshine speeds puddle evaporation fast.
THERMOMETER|溫度計|🌡️|THER-MO-ME-TER|weather|The balcony thermometer reads twenty-two today.
ANEMOMETER|風速計|💨|A-NE-MO-ME-TER|weather|Spinning cups power the rooftop anemometer.
HYGROMETER|濕度計|💧|HY-GRO-ME-TER|weather|Libraries track dampness using a hygrometer.
HURRICANE|颶風|🌀|HUR-RI-CANE|weather|Coastal towns prepare early for hurricanes.
THUNDERSTORM|雷暴|⛈️|THUN-DER-STORM|weather|Unplug electronics during a heavy thunderstorm.
CLOUDBURST|驟雨|🌧️|CLOUD-BURST|weather|A sudden cloudburst filled the school gutters.
HEATWAVE|熱浪|🥵|HEAT-WAVE|weather|Shade trees cool pavements during heatwaves.
COLDSNAP|寒流|🥶|COLD-SNAP|weather|A sudden cold snap called for wool beanies.
WHITEOUT|白茫雪景|❄️|WHITE-OUT|weather|Drivers pause safely during a mountain whiteout.
LANDSLIDE|山泥傾瀉|⛰️|LAND-SLIDE|weather|Heavy rain increases hillside landslide risks.
WATERSPOUT|水龍捲|🌊|WA-TER-SPOUT|weather|Sailors report distant waterspouts across bays.
WHIRLWIND|旋風|🌪️|WHIRL-WIND|weather|A playful whirlwind lifted dry park leaves.
ZEPHYR|微風|🍃|ZE-PHYR|weather|A gentle summer zephyr rippled the curtains.
TEMPEST|狂風暴雨|⛈️|TEM-PEST|weather|Old mariners respected every ocean tempest.
SQUALL|驟風|🌬️|SQU-ALL|weather|Brief squalls rocked anchored wooden yachts.
SOLSTICE|至日|☀️|SOL-STICE|weather|Summer solstice delivers our longest daylight.
EQUINOX|分日|🌓|E-QUI-NOX|weather|Day and night balance evenly at equinox.
AURORA|極光|🌌|AU-RO-RA|weather|Emerald aurora ribbons dance across polar skies.
HALO|日暈|🌟|HA-LO|weather|A soft misty halo ringed the winter moon.
MIRAGE|海市蜃樓|🏜️|MI-RAGE|weather|Hot desert air creates a shimmering mirage.
GUSTY|陣風|💨|GUS-TY|weather|Gusty ridges demand sturdy hiking hats.
TORRENTIAL|傾盆大雨|🌧️|TOR-REN-TIAL|weather|Torrential showers cancelled outdoor soccer.
SCORCHING|酷熱|☀️|SCOR-CHING|weather|Take extra breaks under scorching noon rays.
MUGGY|悶熱潮濕|💦|MUG-GY|weather|Calm fans help ease muggy summer nights.
INCLEMENT|惡劣天氣|⛈️|IN-CLE-MENT|weather|Indoor halls welcome pupils in inclement weather.
SULTRY|悶熱|🌡️|SUL-TRY|weather|Twilight brought relief after sultry hours.
TEMPESTUOUS|狂風|🌪️|TEM-PES-TU-OUS|weather|Strong ropes secured tents in tempestuous gusts.
COLDER|較冷|🧊|COL-DER|weather|Mountain tops stay noticeably colder all year.
WINTRY|冬日般|❄️|WIN-TRY|weather|Warm ginger soup cheers wintry evenings.
DRENCHED|濕透|💧|DREN-CHED|weather|Boots squelched merrily when socks got drenched.
PARCHED|乾涸|🏜️|PAR-CHED|weather|Cracked soil looked parched before monsoon rains.
OVERFLOWING|滿溢|🌊|O-VER-FLOW-ING|weather|Streams bubbled overflowing with fresh rainwater.
SWELTERING|炙熱|🥵|SWEL-TE-RING|weather|Cool libraries offer relief from sweltering air.
TURBULENT|湍急|🌊|TUR-BU-LENT|weather|White foam crowned turbulent typhoon waves.
TRANQUIL|寧靜|🌅|TRAN-QUIL|weather|A tranquil golden dawn followed the storm.
SEASONAL|季節性|🍂|SEA-SO-NAL|weather|Seasonal blossoms brighten hillside trails yearly.
MICROCLIMATE|微氣候|🌿|MI-CRO-CLI-MATE|weather|Shaded valleys keep a cool microclimate.
FORECASTING|預測天氣|📡|FORE-CAS-TING|weather|Satellites make storm forecasting far safer.
BAROMETRIC|氣壓的|🧭|BA-RO-ME-TRIC|weather|Falling barometric pressure signals approaching rain.
SUBTROPICAL|亞熱帶|🌴|SUB-TRO-PI-CAL|weather|Hong Kong enjoys lush subtropical greenery.
PERMAFROST|永凍土|🧊|PER-MA-FROST|weather|Northern tundras rest upon deep permafrost.
DROPS|水珠|💧|DR-OPS|weather|Dew drops glimmer softly across spider webs.
GLACIAL|冰冷|❄️|GLA-CIAL|weather|Glacial winds blew crisp across mountain passes.
RADIANT|燦爛|✨|RA-DI-ANT|weather|Radiant sunlight warmed the knitted meadow.
SERENE|晴朗寧靜|🌤️|SE-RENE|weather|Evening skies glowed serene above the bay.
OBSERVATORY|天文台|🔭|OB-SER-VA-TO-RY|places|The observatory issues timely typhoon signals.
PLANETARIUM|太空館|🌌|PLA-NE-TA-RI-UM|places|Stars sparkle brightly across the planetarium dome.
BOTANICAL|植物園|🌺|BO-TA-NI-CAL|places|Rare orchids flourish inside botanical gardens.
SANCTUARY|保護區|🦩|SANC-TU-A-RY|places|Migrating birds rest safely in Mai Po sanctuary.
CONSERVATORY|音樂廳|🎼|CON-SER-VA-TO-RY|places|Young violinists rehearse inside the conservatory.
AMPHITHEATRE|露天劇場|🎭|AM-PHI-THEA-TRE|places|Stone steps curve neatly around the amphitheatre.
CATHEDRAL|大教堂|⛪|CA-THE-DRAL|places|Stained glass glows richly inside the cathedral.
MONASTERY|修道院|⛩️|MO-NAS-TE-RY|places|Quiet stone paths circle the hilltop monastery.
RESERVOIR|水塘|🏞️|RE-SER-VOIR|places|Green peaks mirror clearly in the reservoir.
PENINSULA|半島|🗺️|PE-NIN-SU-LA|places|Sea breezes sweep across the sunny peninsula.
ARCHIPELAGO|群島|🏝️|AR-CHI-PE-LA-GO|places|Dozens of islets form a scenic archipelago.
ESTUARY|河口|🌊|ES-TU-A-RY|places|Fresh and salt water mingle inside the estuary.
LAGOON|潟湖|🏖️|LA-GOON|places|Clear turquoise water fills the calm lagoon.
WETLAND|濕地|🌿|WET-LAND|places|Boardwalks wind gently above vibrant wetlands.
MANGROVE|紅樹林|🌱|MAN-GROVE|places|Tangled mangrove roots shelter tiny crabs.
TUNDRA|苔原|❄️|TUN-DRA|places|Hardy mosses bloom briefly across summer tundra.
SAVANNAH|大草原|🦁|SA-VAN-NAH|places|Acacia trees shade the wide golden savannah.
RAINFOREST|雨林|🌴|RAIN-FOR-EST|places|Towering trees shelter colourful rainforest birds.
MEGALOPOLIS|大都會|🏙️|ME-GA-LO-PO-LIS|places|Fast rail connects the lively megalopolis.
METROPOLIS|都會|🌆|ME-TRO-PO-LIS|places|Harbour towers glow across the metropolis.
NEIGHBOURHOOD|社區|🏘️|NEIGH-BOUR-HOOD|places|Neighbours greet kindly across our neighbourhood.
PROMENADE|海濱長廊|🚶|PRO-ME-NADE|places|Families stroll happily along the sea promenade.
BOULEVARD|林蔭大道|🌳|BOU-LE-VARD|places|Cafe umbrellas line the wide boulevard.
COURTYARD|中庭|🪴|COURT-YARD|places|Benches invite reading in the sunny courtyard.
EMPORIUM|百貨商場|🏬|EM-PO-RI-UM|places|Handicrafts fill the historic craft emporium.
APOTHECARY|藥材舖|🌿|A-PO-THE-CA-RY|places|Wooden drawers line the fragrant apothecary.
EMBASSY|大使館|🏛️|EM-BAS-SY|places|Flags flutter gently outside every embassy.
CONSULATE|領事館|🏛️|CON-SU-LATE|places|Visitors renew travel papers at the consulate.
MUNICIPALITY|市政廳|🏢|MU-NI-CI-PA-LI-TY|places|Community fairs brighten the municipality square.
HERITAGE|古蹟區|🏺|HE-RI-TAGE|places|Preserved heritage buildings tell city stories.
CITADEL|堡壘|🏰|CI-TA-DEL|places|Old walls guard the hilltop stone citadel.
FORTRESS|要塞|🏰|FOR-TRESS|places|Coastal cannons still rest at the old fortress.
BOARDWALK|木棧道|🥾|BOARD-WALK|places|Elevated boardwalks keep delicate grasses safe.
QUAY|碼頭邊|⚓|QU-AY|places|Wooden fishing trawlers moor along the quay.
MARINA|遊艇會|🛥️|MA-RI-NA|places|White masts sway gently across the marina.
ESPLANADE|海傍大道|🌅|ES-PLA-NADE|places|Evening runners pass along the calm esplanade.
TERRACE|梯田|🌾|TER-RACE|places|Green rice terraces curve smoothly down hills.
PLATEAU|高原|⛰️|PLA-TEAU|places|Cool dry winds sweep the grassy plateau.
GLACIER|冰川|🧊|GLA-CIER|places|Blue ice slowly shifts along the glacier.
FJORD|峽灣|🏞️|FJ-ORD|places|Steep cliffs tower neatly beside the fjord.
OASIS|綠洲|🌴|O-A-SIS|places|Tall palms shade travellers at the oasis.
CREVICE|岩縫|🪨|CRE-VICE|places|Tiny ferns peek cheerfully from damp crevices.
PRECIPICE|懸崖|⛰️|PRE-CI-PICE|places|Guard rails keep hikers safe near the precipice.
SANITORIUM|療養院|🏥|SA-NI-TO-RI-UM|places|Sunny hilltop paths calm restful recovery spots.
ARCHIVE|檔案館|🗄️|AR-CHIVE|places|White gloves protect maps inside the archive.
PAVILION|展覽館|🏛️|PA-VI-LI-ON|places|Bamboo lanterns decorate the garden pavilion.
COLOSSEUM|圓形劇場|🏟️|CO-LOS-SE-UM|places|Ancient arches still circle the grand colosseum.
ACROPOLIS|衛城|🏛️|A-CRO-PO-LIS|places|History gleams brightly atop the stone acropolis.
OBELISK|方尖碑|🗼|O-BE-LISK|places|Tall stone obelisks mark sunny town plazas.
LANDMARK|地標|📍|LAND-MARK|places|The harbour clock tower remains a beloved landmark.
`;
