from flask import Blueprint, request, jsonify

quiz_bp = Blueprint('quiz', __name__)

QUIZZES = {
    "stres-seviyeni-ogren": {
        "id": "stres-seviyeni-ogren",
        "title": "Stres Seviyeni Öğren",
        "description": "Son zamanlarda ne kadar streslisin? 15 soruda detaylıca öğren!",
        "image_emoji": "😰",
        "type": "sum",
        "questions": [
            {
                "id": 1,
                "text": "Sabah uyandığında ilk hissin ne oluyor?",
                "options": [
                    {"id": "a", "text": "Enerjik ve motiveyim", "score": 1},
                    {"id": "b", "text": "Normal, idare eder", "score": 2},
                    {"id": "c", "text": "Yorgun hissediyorum", "score": 3},
                    {"id": "d", "text": "Hiç kalkmak istemiyorum", "score": 4},
                ]
            },
            {
                "id": 2,
                "text": "Sınavlara veya projelere ne kadar önceden hazırlanırsın?",
                "options": [
                    {"id": "a", "text": "Haftalar öncesinden planlarım", "score": 1},
                    {"id": "b", "text": "Bir hafta önce başlarım", "score": 2},
                    {"id": "c", "text": "Son gün yoğun çalışma", "score": 3},
                    {"id": "d", "text": "Hazırlanamıyorum, panik yapıyorum", "score": 4},
                ]
            },
            {
                "id": 3,
                "text": "Arkadaşlarınla vakit geçirmek seni nasıl hissettiriyor?",
                "options": [
                    {"id": "a", "text": "Çok mutlu ediyor, enerjimi yükseltiyor", "score": 1},
                    {"id": "b", "text": "Güzel ama bazen yoruyor", "score": 2},
                    {"id": "c", "text": "Son zamanlarda pek istemiyorum", "score": 3},
                    {"id": "d", "text": "Hiç kimseyle görüşmek istemiyorum", "score": 4},
                ]
            },
            {
                "id": 4,
                "text": "Uyku düzenin nasıl?",
                "options": [
                    {"id": "a", "text": "Düzenli uyuyorum, dinlenmiş kalkıyorum", "score": 1},
                    {"id": "b", "text": "Bazen bozuluyor ama genelde iyi", "score": 2},
                    {"id": "c", "text": "Geç yatıp geç kalkıyorum, yorgunum", "score": 3},
                    {"id": "d", "text": "Uyuyamıyorum veya çok fazla uyuyorum", "score": 4},
                ]
            },
            {
                "id": 5,
                "text": "Bir sorunla karşılaştığında ilk tepkin ne?",
                "options": [
                    {"id": "a", "text": "Sakin kalırım, çözüm ararım", "score": 1},
                    {"id": "b", "text": "Biraz endişelenip sonra çözüm ararım", "score": 2},
                    {"id": "c", "text": "Paniklerim ama toparlarım", "score": 3},
                    {"id": "d", "text": "Donup kalıyorum, ne yapacağımı bilemiyorum", "score": 4},
                ]
            },
            {
                "id": 6,
                "text": "Günlük beslenmene dikkat ediyor musun?",
                "options": [
                    {"id": "a", "text": "Evet, düzenli ve sağlıklı besleniyorum", "score": 1},
                    {"id": "b", "text": "Çoğunlukla dikkat ederim", "score": 2},
                    {"id": "c", "text": "Öğün atlıyorum, fast food yiyorum", "score": 3},
                    {"id": "d", "text": "İştahım yok veya durmadan yiyorum", "score": 4},
                ]
            },
            {
                "id": 7,
                "text": "Derslere/İşlere olan motivasyonun nasıl?",
                "options": [
                    {"id": "a", "text": "Hedeflerim var, motiveyim", "score": 1},
                    {"id": "b", "text": "Bazı konular ilgimi çekiyor", "score": 2},
                    {"id": "c", "text": "Zorunluluktan yapıyorum", "score": 3},
                    {"id": "d", "text": "Hiç motivasyonum kalmadı", "score": 4},
                ]
            },
            {
                "id": 8,
                "text": "Kendine vakit ayırabiliyor musun?",
                "options": [
                    {"id": "a", "text": "Evet, hobilerime zaman ayırıyorum", "score": 1},
                    {"id": "b", "text": "Arada sırada", "score": 2},
                    {"id": "c", "text": "Çok nadir, hep bir şey yetiştirilecek", "score": 3},
                    {"id": "d", "text": "Hiçbir şeye vakit veya istek yok", "score": 4},
                ]
            },
            {
                "id": 9,
                "text": "Fiziksel olarak nasıl hissediyorsun?",
                "options": [
                    {"id": "a", "text": "Enerjik ve sağlıklı", "score": 1},
                    {"id": "b", "text": "Normal, büyük şikayetim yok", "score": 2},
                    {"id": "c", "text": "Baş ağrısı, yorgunluk oluyor", "score": 3},
                    {"id": "d", "text": "Sürekli ağrılarım, gerginliğim var", "score": 4},
                ]
            },
            {
                "id": 10,
                "text": "Gelecekle ilgili ne düşünüyorsun?",
                "options": [
                    {"id": "a", "text": "Umutluyum, planlarım var", "score": 1},
                    {"id": "b", "text": "Belirsiz ama olumlu bakıyorum", "score": 2},
                    {"id": "c", "text": "Endişeli, ne olacak bilmiyorum", "score": 3},
                    {"id": "d", "text": "Karamsar, hiçbir şey iyi olmayacak gibi", "score": 4},
                ]
            },
            {
                "id": 11,
                "text": "Odaklanma süren son zamanlarda nasıl?",
                "options": [
                    {"id": "a", "text": "Saatlerce odaklanabilirim", "score": 1},
                    {"id": "b", "text": "Genelde iyi, bazen dikkatim dağılır", "score": 2},
                    {"id": "c", "text": "Çabuk sıkılıyorum", "score": 3},
                    {"id": "d", "text": "Aklım sürekli başka yerlerde, odaklanamıyorum", "score": 4},
                ]
            },
            {
                "id": 12,
                "text": "Nefes alışverişini nasıl tanımlarsın?",
                "options": [
                    {"id": "a", "text": "Derin ve sakin", "score": 1},
                    {"id": "b", "text": "Normal tempoda", "score": 2},
                    {"id": "c", "text": "Bazen daralıyor gibi hissediyorum", "score": 3},
                    {"id": "d", "text": "Sürekli hızlı ve kesik nefes alıyorum", "score": 4},
                ]
            },
            {
                "id": 13,
                "text": "Eskiden eğlendiğin şeylerden hala keyif alıyor musun?",
                "options": [
                    {"id": "a", "text": "Evet, hala çok keyifliyim", "score": 1},
                    {"id": "b", "text": "Çoğu zaman evet", "score": 2},
                    {"id": "c", "text": "Eskisi kadar sarmıyor", "score": 3},
                    {"id": "d", "text": "Hiçbir şeyden keyif alamıyorum", "score": 4},
                ]
            },
            {
                "id": 14,
                "text": "Gevşeme ve dinlenme becerin nasıl?",
                "options": [
                    {"id": "a", "text": "İstediğim an kafamı boşaltabilirim", "score": 1},
                    {"id": "b", "text": "Zaman alsa da dinlenmeyi bilirim", "score": 2},
                    {"id": "c", "text": "Dinlenirken bile aklımda işler oluyor", "score": 3},
                    {"id": "d", "text": "Sürekli tetikteyim, asla gevşeyemiyorum", "score": 4},
                ]
            },
            {
                "id": 15,
                "text": "Küçük sorunları gözünde büyütme eğilimin var mı?",
                "options": [
                    {"id": "a", "text": "Hayır, mantıklı yaklaşırım", "score": 1},
                    {"id": "b", "text": "Bazen takılırım ama geçer", "score": 2},
                    {"id": "c", "text": "Sık sık gereksiz yere dert ederim", "score": 3},
                    {"id": "d", "text": "Her şey gözümde dağ gibi büyüyor", "score": 4},
                ]
            }
        ],
        "results": [
            {
                "min_score": 15,
                "max_score": 26,
                "title": "Zen Master 🧘",
                "description": "Stres seviyen çok düşük! Harika bir denge kurmuşsun.",
                "color": "#4CAF50"
            },
            {
                "min_score": 27,
                "max_score": 37,
                "title": "Dengeli Gezgin 🌿",
                "description": "Stres seviyen normal aralıkta. Hayatın zorluklarıyla başa çıkabiliyorsun.",
                "color": "#2196F3"
            },
            {
                "min_score": 38,
                "max_score": 48,
                "title": "Stres Yolcusu ⚡",
                "description": "Stres seviyen ortalamanın üzerinde. Mola vermeyi düşünebilirsin.",
                "color": "#FF9800"
            },
            {
                "min_score": 49,
                "max_score": 60,
                "title": "Alarm Durumu 🚨",
                "description": "Stres seviyen oldukça yüksek. Kendini çok yoruyorsun, nefes almanın vakti geldi.",
                "color": "#F44336"
            }
        ]
    },

    "sosyal-batarya": {
        "id": "sosyal-batarya",
        "title": "İçe Dönük müsün, Dışa Dönük mü?",
        "description": "Sosyal ortamlarda enerjin nasıl çalışıyor? 10 soruda sosyal bataryanı keşfet!",
        "image_emoji": "🔋",
        "type": "sum",
        "questions": [
            {
                "id": 1,
                "text": "Yorucu bir haftanın ardından cuma akşamı planın nedir?",
                "options": [
                    {"id": "a", "text": "Tek başıma film izlemek veya kitap okumak", "score": 1},
                    {"id": "b", "text": "Sadece çok yakın bir iki arkadaşımla sakin bir kahve", "score": 2},
                    {"id": "c", "text": "Kalabalık bir arkadaş grubuyla yemeğe çıkmak", "score": 3},
                    {"id": "d", "text": "Büyük bir partiye gidip kurtları dökmek", "score": 4},
                ]
            },
            {
                "id": 2,
                "text": "Yeni bir ortama girdiğinde nasıl davranırsın?",
                "options": [
                    {"id": "a", "text": "Sessizce köşede durur, birinin benimle konuşmasını beklerim.", "score": 1},
                    {"id": "b", "text": "Gözlemlerim, gözüme kestirdiğim bir kişiyle sohbet başlatırım.", "score": 2},
                    {"id": "c", "text": "Çabuk kaynaşırım, birkaç gruba katılıp sohbet ederim.", "score": 3},
                    {"id": "d", "text": "Herkesle tanışır, ortamın enerjisini ben belirlerim.", "score": 4},
                ]
            },
            {
                "id": 3,
                "text": "İnsanlarla mesajlaşma alışkanlığın nasıldır?",
                "options": [
                    {"id": "a", "text": "Mesajlara çok geç dönerim, bazen hiç dönmem.", "score": 1},
                    {"id": "b", "text": "Sadece gerekli durumlarda ve kısa mesajlaşırım.", "score": 2},
                    {"id": "c", "text": "Sohbet etmeyi severim, ses kaydı atmaktan çekinmem.", "score": 3},
                    {"id": "d", "text": "Sürekli çevrimiçiyim, hemen arayıp konuşmayı tercih ederim.", "score": 4},
                ]
            },
            {
                "id": 4,
                "text": "Düşünme tarzın hangisine daha yakın?",
                "options": [
                    {"id": "a", "text": "Uzun uzun içimden düşünür, sonra karar veririm.", "score": 1},
                    {"id": "b", "text": "Düşünürüm ama yakınlarımdan da mutlaka fikir alırım.", "score": 2},
                    {"id": "c", "text": "Konuşurken düşünürüm, sesli tartışmak beni açar.", "score": 3},
                    {"id": "d", "text": "Hemen harekete geçerim, süreç içinde karar veririm.", "score": 4},
                ]
            },
            {
                "id": 5,
                "text": "Grup projelerinde hangi rol sana daha uygun?",
                "options": [
                    {"id": "a", "text": "Kendi kısmımı alıp tek başıma çalışmak", "score": 1},
                    {"id": "b", "text": "Araştırmayı yapıp ekibe rapor sunmak", "score": 2},
                    {"id": "c", "text": "Sunumu hazırlayıp beyin fırtınalarına katılmak", "score": 3},
                    {"id": "d", "text": "Gruba liderlik edip herkesi organize etmek", "score": 4},
                ]
            },
            {
                "id": 6,
                "text": "Tanımadığın biri sana iltifat ettiğinde ne hissedersin?",
                "options": [
                    {"id": "a", "text": "Çok utanırım, ne diyeceğimi bilemem.", "score": 1},
                    {"id": "b", "text": "Teşekkür ederim ama sohbeti hemen bitiririm.", "score": 2},
                    {"id": "c", "text": "Hoşuma gider, kısa bir sohbet açarım.", "score": 3},
                    {"id": "d", "text": "Bayılırım, bu sayede hemen yeni bir arkadaş edinirim.", "score": 4},
                ]
            },
            {
                "id": 7,
                "text": "Bir gün boyunca hiç evden çıkmasan ve kimseyle konuşmasan...",
                "options": [
                    {"id": "a", "text": "Harika! Tam olarak ihtiyacım olan şey.", "score": 1},
                    {"id": "b", "text": "Dinlendirici olur ama ertesi gün çıkmak isterim.", "score": 2},
                    {"id": "c", "text": "Biraz sıkılırım, telefonda birileriyle görüşme ihtiyacı duyarım.", "score": 3},
                    {"id": "d", "text": "Duvarlar üstüme gelir, kesinlikle bana göre değil.", "score": 4},
                ]
            },
            {
                "id": 8,
                "text": "Sosyal ortamlarda ne zaman yorulmaya başlarsın?",
                "options": [
                    {"id": "a", "text": "Gittikten bir saat sonra eve dönmek isterim.", "score": 1},
                    {"id": "b", "text": "Birkaç saat iyidir ama sonrasında pilim biter.", "score": 2},
                    {"id": "c", "text": "Ortam güzelse saatlerce kalabilirim.", "score": 3},
                    {"id": "d", "text": "Asla yorulmam, oradan başka bir etkinliğe bile geçerim.", "score": 4},
                ]
            },
            {
                "id": 9,
                "text": "İdeal tatil anlayışın nedir?",
                "options": [
                    {"id": "a", "text": "Sessiz, ıssız bir doğa evinde kafamı dinlemek", "score": 1},
                    {"id": "b", "text": "Az bilinen, sakin bir kasabayı gezmek", "score": 2},
                    {"id": "c", "text": "Popüler şehirlerde turlamak ve müzeleri gezmek", "score": 3},
                    {"id": "d", "text": "Partilerle dolu popüler bir tatil beldesi", "score": 4},
                ]
            },
            {
                "id": 10,
                "text": "Asansöre bindin ve tanıdık ama çok samimi olmadığın biri var.",
                "options": [
                    {"id": "a", "text": "Telefona bakıyormuş gibi yapar, göz temasından kaçınırım.", "score": 1},
                    {"id": "b", "text": "Sadece hafifçe gülümser ve sessiz kalırım.", "score": 2},
                    {"id": "c", "text": "'Nasılsın?' diye sorar, kısa bir konuşma yaparım.", "score": 3},
                    {"id": "d", "text": "Coşkulu bir sohbete girer, inene kadar konuştururum.", "score": 4},
                ]
            }
        ],
        "results": [
            {
                "min_score": 10,
                "max_score": 17,
                "title": "Gizli Kahraman (Introvert) 🛑",
                "description": "Kendi dünyanda inanılmaz huzurlusun. Enerjini insanlardan değil, kendi içinden alıyorsun.",
                "color": "#673AB7",
                "badge": "introvert"
            },
            {
                "min_score": 18,
                "max_score": 31,
                "title": "Denge Ustası (Ambivert) ⚖️",
                "description": "Sosyal ortamların bukalemunusundur! Duruma göre harika uyum sağlıyorsun.",
                "color": "#00BCD4",
                "badge": "ambivert"
            },
            {
                "min_score": 32,
                "max_score": 40,
                "title": "Sosyal Kelebek (Extrovert) 🌟",
                "description": "Enerjin sınır tanımıyor! İnsanlarla iletişim kurmak senin süper gücün.",
                "color": "#FFC107",
                "badge": "extrovert"
            }
        ]
    },

    "harry-potter-binasi": {
        "id": "harry-potter-binasi",
        "title": "Hangi Harry Potter Binasındasın?",
        "description": "Seçmen Şapka seni bekliyor! 20 soruyu dürüstçe yanıtla ve gerçek evini keşfet.",
        "image_emoji": "🧙‍♂️",
        "type": "tally",
        "questions": [
            {
                "id": 1,
                "text": "Ormanda yürürken yol dörde ayrıldı. Hangi yola saparsın?",
                "options": [
                    {"id": "a", "category": "G", "text": "Karanlık, ürkütücü ama macera vaat eden dar patika"},
                    {"id": "b", "category": "H", "text": "Güneşli, çiçeklerle dolu ve huzur veren geniş yol"},
                    {"id": "c", "category": "R", "text": "Üzerinde eski rünler ve semboller olan taş döşeli gizemli yol"},
                    {"id": "d", "category": "S", "text": "Sisli, nereye gittiği belli olmayan ama güvende hissettiren yol"},
                ]
            },
            {
                "id": 2,
                "text": "Tarihte nasıl hatırlanmak istersin?",
                "options": [
                    {"id": "a", "category": "G", "text": "Cesur ve kahraman"},
                    {"id": "b", "category": "H", "text": "İyi kalpli ve güvenilir"},
                    {"id": "c", "category": "R", "text": "Bilge ve dahi"},
                    {"id": "d", "category": "S", "text": "Güçlü ve saygıdeğer"},
                ]
            },
            {
                "id": 3,
                "text": "Önünde dört sihirli içecek var. Hangisini içersin?",
                "options": [
                    {"id": "a", "category": "S", "text": "Sana anında üstün bir ikna yeteneği veren gümüş sıvı"},
                    {"id": "b", "category": "G", "text": "İçtiğinde sana yenilmezlik hissi veren ateş rengi iksir"},
                    {"id": "c", "category": "R", "text": "Zihnini açıp sırları fısıldayan mor iksir"},
                    {"id": "d", "category": "H", "text": "Tüm hastalıklarını alan altın sarısı iksir"},
                ]
            },
            {
                "id": 4,
                "text": "Bir troll Hogwarts koridorlarında arkadaşına saldırıyor. Ne yaparsın?",
                "options": [
                    {"id": "a", "category": "R", "text": "Çevredeki nesneleri kullanarak zekice bir dikkat dağıtma büyüsü yaparım."},
                    {"id": "b", "category": "H", "text": "Yardım çağırmak için hemen profesörlere koşarım."},
                    {"id": "c", "category": "S", "text": "Durumu analiz ederim, yenebileceğimden eminsem saldırırım."},
                    {"id": "d", "category": "G", "text": "Hiç düşünmeden asamı çeker ve arkadaşım için araya girerim."},
                ]
            },
            {
                "id": 5,
                "text": "En nefret ettiğin insan tipi hangisidir?",
                "options": [
                    {"id": "a", "category": "R", "text": "Cahil ve öğrenmeye kapalı olanlar"},
                    {"id": "b", "category": "H", "text": "Bencil ve kibirli olanlar"},
                    {"id": "c", "category": "G", "text": "Korkak ve sorumluluktan kaçanlar"},
                    {"id": "d", "category": "S", "text": "Zayıf karakterli ve sıradan olanlar"},
                ]
            },
            {
                "id": 6,
                "text": "Hogwarts'a hangi evcil hayvanı götürürdün?",
                "options": [
                    {"id": "a", "category": "S", "text": "Siyah, sinsi bir kedi veya yılan"},
                    {"id": "b", "category": "R", "text": "Zeki ve gözlemci bir baykuş"},
                    {"id": "c", "category": "H", "text": "Sevimli ve sadık bir kurbağa"},
                    {"id": "d", "category": "G", "text": "Büyük, gösterişli ve gürültücü bir baykuş"},
                ]
            },
            {
                "id": 7,
                "text": "Bir sınavda hile yapma fırsatın var ve kesinlikle yakalanmayacaksın.",
                "options": [
                    {"id": "a", "category": "S", "text": "Yaparım. Önemli olan en yüksek notu alıp öne çıkmaktır."},
                    {"id": "b", "category": "R", "text": "Yapmam. Kendi bilgimle almadığım notun bir değeri yoktur."},
                    {"id": "c", "category": "H", "text": "Yapmam. Bu diğer öğrencilere karşı büyük bir haksızlık olur."},
                    {"id": "d", "category": "G", "text": "Sınav çok anlamsızsa yapabilirim, kuralları esnetmek gerekir."},
                ]
            },
            {
                "id": 8,
                "text": "Karanlık bir odadasın. Hangisini alırsın?",
                "options": [
                    {"id": "a", "category": "G", "text": "Kılıç"},
                    {"id": "b", "category": "H", "text": "Sandık"},
                    {"id": "c", "category": "R", "text": "Kitap"},
                    {"id": "d", "category": "S", "text": "Yüzük"},
                ]
            },
            {
                "id": 9,
                "text": "Biri seninle dalga geçtiğinde tepkin ne olur?",
                "options": [
                    {"id": "a", "category": "S", "text": "Ona unutamayacağı bir karşılık veririm, lafın altında kalmam."},
                    {"id": "b", "category": "G", "text": "Yüzüne karşı öfkeyle tepki gösteririm, sınırını bildiririm."},
                    {"id": "c", "category": "R", "text": "Zekice bir laf sokarak onu kendi silahıyla vururum."},
                    {"id": "d", "category": "H", "text": "Umursamamaya çalışırım, tartışmayı büyütmek istemem."},
                ]
            },
            {
                "id": 10,
                "text": "Kelid Aynası'na (en derin arzularını gösteren ayna) baksaydın ne görürdün?",
                "options": [
                    {"id": "a", "category": "G", "text": "Büyük bir kötülüğü yenmiş bir kahraman"},
                    {"id": "b", "category": "H", "text": "Ailem ve arkadaşlarımla sıcak, sevgi dolu bir ortam"},
                    {"id": "c", "category": "R", "text": "Dünyanın en zor bulmacasını çözmüş halim"},
                    {"id": "d", "category": "S", "text": "Güç, zenginlik ve herkesin bana saygı duyduğu bir makam"},
                ]
            },
            {
                "id": 11,
                "text": "Hangi büyülü eşyaya sahip olmak isterdin?",
                "options": [
                    {"id": "a", "category": "R", "text": "Görünmezlik Pelerini"},
                    {"id": "b", "category": "S", "text": "Mürver Asa"},
                    {"id": "c", "category": "G", "text": "Çapulcu Haritası"},
                    {"id": "d", "category": "H", "text": "Diriltme Taşı"},
                ]
            },
            {
                "id": 12,
                "text": "Amortentia (Aşk İksiri) senin için nasıl kokardı?",
                "options": [
                    {"id": "a", "category": "R", "text": "Yeni kitap sayfaları, mürekkep ve yağmur"},
                    {"id": "b", "category": "G", "text": "Odun ateşi, rüzgar ve deri"},
                    {"id": "c", "category": "H", "text": "Taze pişmiş kurabiye, toprak ve ev"},
                    {"id": "d", "category": "S", "text": "Lüks parfüm, okyanus ve karanfil"},
                ]
            },
            {
                "id": 13,
                "text": "Bir projede takım lideri oldun. Nasıl bir lidersin?",
                "options": [
                    {"id": "a", "category": "S", "text": "Hedefe ulaşmak için gerekirse diktatör gibi davranırım."},
                    {"id": "b", "category": "H", "text": "Herkesin fikrini dinler, adil iş dağılımı yaparım."},
                    {"id": "c", "category": "G", "text": "En zor kısımları ben üstlenir, ekibime ilham veririm."},
                    {"id": "d", "category": "R", "text": "En stratejik planı yapar, kimin nede iyi olduğunu belirlerim."},
                ]
            },
            {
                "id": 14,
                "text": "Geceleri rüyanda en çok ne görüyorsun?",
                "options": [
                    {"id": "a", "category": "G", "text": "Aksiyon dolu maceralar, uçmak veya savaşmak"},
                    {"id": "b", "category": "R", "text": "Karmaşık rüyalar, bulmacalar veya farklı boyutlar"},
                    {"id": "c", "category": "H", "text": "Günlük yaşamdan tanıdık, huzurlu anlar"},
                    {"id": "d", "category": "S", "text": "Kendi hedeflerime ulaştığım, başardığım senaryolar"},
                ]
            },
            {
                "id": 15,
                "text": "Hangi profesörden ders almak isterdin?",
                "options": [
                    {"id": "a", "category": "G", "text": "Remus Lupin (Karanlık Sanatlara Karşı Savunma)"},
                    {"id": "b", "category": "S", "text": "Severus Snape (İksirler)"},
                    {"id": "c", "category": "R", "text": "Filius Flitwick (Tılsım)"},
                    {"id": "d", "category": "H", "text": "Pomona Sprout (Bitkibilim)"},
                ]
            },
            {
                "id": 16,
                "text": "Hogwarts'ta hafta sonu boşsun. Neredesin?",
                "options": [
                    {"id": "a", "category": "R", "text": "Kütüphanenin en sessiz köşesinde kitap okuyorum."},
                    {"id": "b", "category": "G", "text": "Quidditch sahasında antrenman yapıyorum."},
                    {"id": "c", "category": "S", "text": "Zindanlarda kendi planlarım üzerinde çalışıyorum."},
                    {"id": "d", "category": "H", "text": "Ortak salonda şömine karşısında arkadaşlarımla sohbet ediyorum."},
                ]
            },
            {
                "id": 17,
                "text": "En büyük korkun (Böcürtün) nedir?",
                "options": [
                    {"id": "a", "category": "S", "text": "Sıradanlaşmak, unutulmak ve başarısız olmak"},
                    {"id": "b", "category": "R", "text": "Cahil kalmak veya aklımı kaybetmek"},
                    {"id": "c", "category": "G", "text": "Sevdiklerime zarar gelmesi ve onları kurtaramamak"},
                    {"id": "d", "category": "H", "text": "Yalnız kalmak ve herkes tarafından dışlanmak"},
                ]
            },
            {
                "id": 18,
                "text": "Sence sihrin en güzel yanı nedir?",
                "options": [
                    {"id": "a", "category": "H", "text": "İnsanlara yardım edebilmek ve hayatı kolaylaştırmak"},
                    {"id": "b", "category": "R", "text": "Sürekli keşfedilecek yeni bir bilgi okyanusu olması"},
                    {"id": "c", "category": "S", "text": "Bana sıradan insanlardan üstün bir güç vermesi"},
                    {"id": "d", "category": "G", "text": "Dünyadaki kötülüklerle savaşmak için harika bir silah olması"},
                ]
            },
            {
                "id": 19,
                "text": "Seni en iyi tanımlayan element hangisi?",
                "options": [
                    {"id": "a", "category": "G", "text": "Ateş (Tutkulu, yakıcı, cesur)"},
                    {"id": "b", "category": "H", "text": "Toprak (Sağlam, güvenilir, besleyici)"},
                    {"id": "c", "category": "R", "text": "Hava (Özgür, zeki, her yere ulaşan)"},
                    {"id": "d", "category": "S", "text": "Su (Derin, gizemli, şekil alan)"},
                ]
            },
            {
                "id": 20,
                "text": "Karşına konuşan bir tablo çıktı ve senden bir şifre istiyor.",
                "options": [
                    {"id": "a", "category": "G", "text": "Korkusuz Yürek"},
                    {"id": "b", "category": "R", "text": "Sonsuz Bilgelik"},
                    {"id": "c", "category": "S", "text": "Mutlak Güç"},
                    {"id": "d", "category": "H", "text": "Sarsılmaz Sadakat"},
                ]
            }
        ],
        "results": {
            "G": {
                "title": "Gryffindor 🦁",
                "description": "Cesur, kararlı ve şövalye ruhlusun! Haksızlıklara asla göz yummaz, doğru bildiğin yolda ilerlersin.",
                "color": "#D32F2F",
                "badge": "gryffindor"
            },
            "H": {
                "title": "Hufflepuff 🦡",
                "description": "Sadık, adil ve çalışkansın. İnsanlar sana güvenebileceklerini çok iyi biliyor.",
                "color": "#FBC02D",
                "badge": "hufflepuff"
            },
            "R": {
                "title": "Ravenclaw 🦅",
                "description": "Zeki, bilge ve öğrenmeye açsın. Problemleri aklınla çözmek tam sana göre.",
                "color": "#1976D2",
                "badge": "ravenclaw"
            },
            "S": {
                "title": "Slytherin 🐍",
                "description": "Hırslı, kurnaz ve lider ruhlusun. İstediğini elde etmek için sınırları zorlarsın.",
                "color": "#388E3C",
                "badge": "slytherin"
            }
        }
    },

    "got-hanesi": {
        "id": "got-hanesi",
        "title": "Hangi Game of Thrones Hanesindensin?",
        "description": "Westeros'un zorlu dünyasında kime sadıksın? 20 soruyu çöz, gerçek haneni öğren!",
        "image_emoji": "⚔️",
        "type": "tally",
        "questions": [
            {
                "id": 1,
                "text": "Sana göre hayattaki en önemli şey nedir?",
                "options": [
                    {"id": "a", "category": "ST", "text": "Onur, dürüstlük ve aile bağları"},
                    {"id": "b", "category": "LA", "text": "Güç, zenginlik ve ailenin mirası"},
                    {"id": "c", "category": "TA", "text": "Mutlak hakimiyet ve dünyayı değiştirmek"},
                    {"id": "d", "category": "TY", "text": "Güzellik, refah ve perde arkasından kontrol"},
                ]
            },
            {
                "id": 2,
                "text": "Düşmanların sana karşı birleşiyor. Stratejin ne olur?",
                "options": [
                    {"id": "a", "category": "BA", "text": "Korkusuzca ordumun en önünde savaşa dalarım."},
                    {"id": "b", "category": "MA", "text": "Geri çekilirmiş gibi yapıp tuzaklarımda yok ederim."},
                    {"id": "c", "category": "LA", "text": "Para ve diplomasiyle onları içeriden bölerim."},
                    {"id": "d", "category": "GR", "text": "Denizlere açılır, beklemedikleri bir anda saldırırım."},
                ]
            },
            {
                "id": 3,
                "text": "Birine verilen sözler hakkında ne düşünüyorsun?",
                "options": [
                    {"id": "a", "category": "ST", "text": "Söz namustur, canım pahasına tutarım."},
                    {"id": "b", "category": "TY", "text": "Sözler sadece şartlar uygun olduğu sürece geçerlidir."},
                    {"id": "c", "category": "MA", "text": "Sadece gerçekten saygı duyduğum kişilere verdiğim sözü tutarım."},
                    {"id": "d", "category": "TA", "text": "Ben kimseden söz almam, sadece itaat beklerim."},
                ]
            },
            {
                "id": 4,
                "text": "Savaşta hangi silahı tercih ederdin?",
                "options": [
                    {"id": "a", "category": "ST", "text": "Atalardan kalma devasa bir Valyria çeliği kılıç"},
                    {"id": "b", "category": "BA", "text": "Ağır, ezici ve ölümcül bir savaş çekici"},
                    {"id": "c", "category": "MA", "text": "Hafif, zehirli ve çok hızlı bir mızrak"},
                    {"id": "d", "category": "GR", "text": "Korsan baltası ve yakın dövüş hançeri"},
                ]
            },
            {
                "id": 5,
                "text": "Bir şehri ele geçirdin, ilk emrin ne olur?",
                "options": [
                    {"id": "a", "category": "TA", "text": "Bana boyun eğmeyen herkesi ateşe verin."},
                    {"id": "b", "category": "TY", "text": "Halka yiyecek dağıtıp beni sevmelerini sağlayın."},
                    {"id": "c", "category": "LA", "text": "Hazineye el koyun ve yeni vergiler belirleyin."},
                    {"id": "d", "category": "ST", "text": "Yağmayı yasaklayın, adaleti yeniden tesis edin."},
                ]
            },
            {
                "id": 6,
                "text": "Hangi hayvanla ruhani bir bağ kurmak istersin?",
                "options": [
                    {"id": "a", "category": "TA", "text": "Ejderha (Yıkıcı ve görkemli)"},
                    {"id": "b", "category": "ST", "text": "Ulu Kurt (Sadık ve vahşi)"},
                    {"id": "c", "category": "LA", "text": "Aslan (Gururlu ve yırtıcı)"},
                    {"id": "d", "category": "BA", "text": "Geyik (Güçlü ve inatçı)"},
                ]
            },
            {
                "id": 7,
                "text": "Biri sana ihanet ettiğinde tepkin ne olur?",
                "options": [
                    {"id": "a", "category": "MA", "text": "Yıllarca bekleyebilirim ama intikamımı çok acı alırım."},
                    {"id": "b", "category": "GR", "text": "Onun sahip olduğu her şeyi elinden alarak ödetirim."},
                    {"id": "c", "category": "LA", "text": "Gülümserim ama arkasından kusursuz bir plan kurarım."},
                    {"id": "d", "category": "BA", "text": "Öfkeden deliye döner ve hemen cezasını veririm."},
                ]
            },
            {
                "id": 8,
                "text": "İdeal yaşam alanın neresi olurdu?",
                "options": [
                    {"id": "a", "category": "TY", "text": "Verimli toprakları olan, ılık ve çiçeklerle dolu bir vadi"},
                    {"id": "b", "category": "MA", "text": "Sıcak güneşin altında, okyanus kıyısında egzotik bir saray"},
                    {"id": "c", "category": "ST", "text": "Kışın sert geçtiği, kalın surları olan eski bir kale"},
                    {"id": "d", "category": "GR", "text": "Dalgaların dövdüğü, fırtınalı ve kayalık bir ada"},
                ]
            },
            {
                "id": 9,
                "text": "Politik bir evlilik yapman isteniyor...",
                "options": [
                    {"id": "a", "category": "TY", "text": "Evliliği gücüme güç katmak için bir araç olarak kullanırım."},
                    {"id": "b", "category": "ST", "text": "Ailemin ve halkımın güvenliği için boyun eğerim."},
                    {"id": "c", "category": "MA", "text": "Asla! Sadece aşık olduğum kişiyle birlikte olurum."},
                    {"id": "d", "category": "TA", "text": "Sadece kanımdan veya benim kadar güçlü biriyle evlenirim."},
                ]
            },
            {
                "id": 10,
                "text": "Küçük Konsey'de (Small Council) hangi görevi alırdın?",
                "options": [
                    {"id": "a", "category": "LA", "text": "Kral Eli"},
                    {"id": "b", "category": "TY", "text": "Hazine Başı"},
                    {"id": "c", "category": "GR", "text": "Donanma Başı"},
                    {"id": "d", "category": "BA", "text": "Ordu Komutanı"},
                ]
            },
            {
                "id": 11,
                "text": "Senin için başarının tanımı nedir?",
                "options": [
                    {"id": "a", "category": "TA", "text": "Herkesin önümde diz çökmesi"},
                    {"id": "b", "category": "LA", "text": "Kimsenin yıkamayacağı bir hanedan bırakmak"},
                    {"id": "c", "category": "ST", "text": "Halkımın huzur içinde, güvende yaşaması"},
                    {"id": "d", "category": "MA", "text": "Kendi kurallarıma göre yaşamak"},
                ]
            },
            {
                "id": 12,
                "text": "Zenginlik ve altın senin için ne ifade ediyor?",
                "options": [
                    {"id": "a", "category": "LA", "text": "Her kapıyı açan ve orduları satın alan en büyük güç"},
                    {"id": "b", "category": "TY", "text": "Rahat bir yaşam ve gösteriş için gerekli bir araç"},
                    {"id": "c", "category": "GR", "text": "Altın madenden çıkmaz, düşmandan kılıçla alınır."},
                    {"id": "d", "category": "ST", "text": "Gereklidir ama onurdan önemli değildir."},
                ]
            },
            {
                "id": 13,
                "text": "Sırrını kiminle paylaşırsın?",
                "options": [
                    {"id": "a", "category": "ST", "text": "Sadece en yakın aile üyelerimle"},
                    {"id": "b", "category": "LA", "text": "Sır tutmam, herkesin sırrını öğrenip onlara karşı kullanırım"},
                    {"id": "c", "category": "TY", "text": "Kuşkulanmayacakları kadar güler yüzlü davranıp kimseye söylemem"},
                    {"id": "d", "category": "MA", "text": "Sadece benimle aynı tutkuyu paylaşan yol arkadaşımla"},
                ]
            },
            {
                "id": 14,
                "text": "İnsanları nasıl yönetirsin?",
                "options": [
                    {"id": "a", "category": "TA", "text": "Korku ve mutlak güçle"},
                    {"id": "b", "category": "ST", "text": "Saygı ve adaletle"},
                    {"id": "c", "category": "TY", "text": "Onları sevdiklerine inandırarak, yumuşak güçle"},
                    {"id": "d", "category": "LA", "text": "Borçlandırarak ve bağımlı hale getirerek"},
                ]
            },
            {
                "id": 15,
                "text": "Ailenin karanlık bir sırrı açığa çıkarsa ne yaparsın?",
                "options": [
                    {"id": "a", "category": "LA", "text": "Sırrı yayanları susturur, altınımla olayı kapatırım."},
                    {"id": "b", "category": "ST", "text": "Gerçekle yüzleşir, sonuçlarına onurumla katlanırım."},
                    {"id": "c", "category": "TA", "text": "Bana karşı çıkan herkesi ezer geçerim."},
                    {"id": "d", "category": "MA", "text": "Başkalarının ne düşündüğü umurumda değil."},
                ]
            },
            {
                "id": 16,
                "text": "Bir turnuvada hile yapıldığını fark ettin...",
                "options": [
                    {"id": "a", "category": "ST", "text": "Hemen müdahale eder, hile yapanı ifşa ederim."},
                    {"id": "b", "category": "TY", "text": "Hile yapanı şantajla kendime bağlarım."},
                    {"id": "c", "category": "BA", "text": "Hile yapanın karşısına bizzat çıkar, onu ezerim."},
                    {"id": "d", "category": "GR", "text": "Gerçek savaşta hile diye bir şey yoktur der geçerim."},
                ]
            },
            {
                "id": 17,
                "text": "Hangi sloganın seni daha çok yansıttığını düşünüyorsun?",
                "options": [
                    {"id": "a", "category": "TY", "text": "Güçlenerek Büyürüz"},
                    {"id": "b", "category": "MA", "text": "Eğilmeyiz, Bükülmeyiz, Kırılmayız"},
                    {"id": "c", "category": "GR", "text": "Biz Tohum Ekmeyiz"},
                    {"id": "d", "category": "BA", "text": "Öfke Bizimdir"},
                ]
            },
            {
                "id": 18,
                "text": "Din ve inanç senin için ne anlama geliyor?",
                "options": [
                    {"id": "a", "category": "ST", "text": "Eski Tanrılara, doğaya ve atalarıma saygı duyarım."},
                    {"id": "b", "category": "GR", "text": "Sadece beni güçlendiren denizlerin tanrısına inanırım."},
                    {"id": "c", "category": "TA", "text": "Ben zaten tanrıların yeryüzündeki gölgesiyim."},
                    {"id": "d", "category": "LA", "text": "Din, halkı kontrol etmek için harika bir araçtır."},
                ]
            },
            {
                "id": 19,
                "text": "Güvendiğin biri seni hayal kırıklığına uğratırsa...",
                "options": [
                    {"id": "a", "category": "ST", "text": "Bir şans daha veririm ama bir daha eskisi gibi güvenmem."},
                    {"id": "b", "category": "MA", "text": "Onu hayatımdan tamamen çıkarırım."},
                    {"id": "c", "category": "LA", "text": "Onu artık benim için riskli bir piyon olarak görürüm."},
                    {"id": "d", "category": "TA", "text": "Hayal kırıklığı affedilemez, cezalandırılır."},
                ]
            },
            {
                "id": 20,
                "text": "Kış geliyor... İlk hazırlığın nedir?",
                "options": [
                    {"id": "a", "category": "ST", "text": "Halkım için erzak depolarım."},
                    {"id": "b", "category": "TY", "text": "Güneye iner, sıcak şarabımı içerek baharı beklerim."},
                    {"id": "c", "category": "BA", "text": "Fırtına ne kadar sert olursa olsun ayakta kalmaya odaklanırım."},
                    {"id": "d", "category": "GR", "text": "Zayıflayan topraklara yağma yapmak için gemilerimi hazırlarım."},
                ]
            }
        ],
        "results": {
            "ST": {
                "title": "Stark Hanesi 🐺",
                "description": "Kuzey unutmaz! Onurlu, adil ve ailene aşırı bağlısın.",
                "color": "#9E9E9E",
                "badge": "stark"
            },
            "LA": {
                "title": "Lannister Hanesi 🦁",
                "description": "Zeki, stratejik ve zenginsin. Aklını kullanarak her durumdan sıyrılabilirsin.",
                "color": "#F44336",
                "badge": "lannister"
            },
            "TA": {
                "title": "Targaryen Hanesi 🐉",
                "description": "Ateş ve Kan! İddialı, tutkulu ve durdurulamazsın.",
                "color": "#D32F2F",
                "badge": "targaryen"
            },
            "BA": {
                "title": "Baratheon Hanesi 🦌",
                "description": "Savaşçı ruhlu, güçlü ve inatçısın. Engelleri ezip geçersin.",
                "color": "#FFC107",
                "badge": "baratheon"
            },
            "TY": {
                "title": "Tyrell Hanesi 🌹",
                "description": "Zarif, diplomatik ve kurnazsın. Düşmanlarını zekayla ve gülümseyerek yenersin.",
                "color": "#4CAF50",
                "badge": "tyrell"
            },
            "MA": {
                "title": "Martell Hanesi ☀️",
                "description": "Özgür ruhlu, tutkulu ve bağımsızsın. Kendi kurallarınla yaşarsın.",
                "color": "#FF9800",
                "badge": "martell"
            },
            "GR": {
                "title": "Greyjoy Hanesi 🦑",
                "description": "Gözü kara, asi ve acımasızsın. İstediğini kendi gücünle söküp alırsın.",
                "color": "#607D8B",
                "badge": "greyjoy"
            }
        }
    }
}

# ─────────────────────────────────────────
# QUIZ API ENDPOINTLERİ
# ─────────────────────────────────────────

@quiz_bp.route('/list', methods=['GET'])
def list_quizzes():
    quizzes = []
    for quiz_id, quiz in QUIZZES.items():
        quizzes.append({
            "id": quiz["id"],
            "title": quiz["title"],
            "description": quiz["description"],
            "image_emoji": quiz["image_emoji"],
            "question_count": len(quiz["questions"])
        })
    return jsonify({"quizzes": quizzes}), 200


@quiz_bp.route('/<quiz_id>', methods=['GET'])
def get_quiz(quiz_id):
    quiz = QUIZZES.get(quiz_id)
    if not quiz:
        return jsonify({"error": "Test bulunamadı."}), 404

    questions = []
    for q in quiz["questions"]:
        options = [{"id": o["id"], "text": o["text"]} for o in q["options"]]
        questions.append({
            "id": q["id"],
            "text": q["text"],
            "options": options
        })

    return jsonify({
        "id": quiz["id"],
        "title": quiz["title"],
        "description": quiz["description"],
        "questions": questions
    }), 200


@quiz_bp.route('/<quiz_id>/submit', methods=['POST'])
def submit_quiz(quiz_id):
    quiz = QUIZZES.get(quiz_id)
    if not quiz:
        return jsonify({"error": "Test bulunamadı."}), 404

    data = request.get_json() or {}
    answers = data.get("answers", {})

    if not answers:
        return jsonify({"error": "Cevaplar zorunludur."}), 400

    answered = 0
    result = None
    quiz_type = quiz.get("type", "sum")

    # 1. MANTIK: KATEGORİ SAYMA (Harry Potter, GoT)
    if quiz_type == "tally":
        category_counts = {}
        for question in quiz["questions"]:
            q_id = str(question["id"])
            selected = answers.get(q_id)
            if selected:
                for option in question["options"]:
                    if option["id"] == selected:
                        cat = option["category"]
                        category_counts[cat] = category_counts.get(cat, 0) + 1
                        answered += 1
                        break
        
        if answered != len(quiz["questions"]):
            return jsonify({"error": f"Tüm soruları cevaplamalısınız. {answered}/{len(quiz['questions'])} cevaplanmış."}), 400

        winning_category = max(category_counts, key=category_counts.get)
        result = quiz["results"][winning_category]

    # 2. MANTIK: PUAN TOPLAMA (Stres, Sosyal Batarya)
    else:
        total_score = 0
        for question in quiz["questions"]:
            q_id = str(question["id"])
            selected = answers.get(q_id)
            if selected:
                for option in question["options"]:
                    if option["id"] == selected:
                        total_score += option.get("score", 0)
                        answered += 1
                        break

        if answered != len(quiz["questions"]):
            return jsonify({"error": f"Tüm soruları cevaplamalısınız. {answered}/{len(quiz['questions'])} cevaplanmış."}), 400

        for r in quiz["results"]:
            if r["min_score"] <= total_score <= r["max_score"]:
                result = r
                break
        
        if not result:
            result = quiz["results"][-1]

    # Tertemiz, DB'ye dokunmayan response
    response = {
        "quiz_title": quiz["title"],
        "result": {
            "title": result["title"],
            "description": result["description"],
            "color": result["color"]
        }
    }

    if "badge" in result:
        response["result"]["badge"] = result["badge"]

    return jsonify(response), 200

@quiz_bp.route('/test', methods=['GET'])
def test():
    return jsonify({"message": "Quiz route çalışıyor!"}), 200