// 7. Sınıf Sosyal Bilgiler — İzleme 5 ve İzleme 6 Soru Bankası (20 Soru)
window.ETUT_QUESTIONS = [
  // ===================== İZLEME 5 =====================
  {
    id: "iz5-1",
    exam: 5,
    examLabel: "İzleme 5",
    number: 1,
    topic: "Kanuni Dönemi ve Akdeniz Hakimiyeti",
    image: "assets/iz5_q1.png",
    imageAlt: "I. Süleyman Dönemi (1520-1566) Osmanlı İmparatorluğu Haritası",
    imageCaption: "I. Süleyman Dönemi: 1520–1566",
    stemBefore: "Kanuni Sultan Süleyman dönemine ait verilen harita incelendiğinde,",
    romanItems: [
      "Afrika’nın kuzey topraklarında hakimiyet kurulduğu",
      "Akdeniz’de Osmanlı hakimiyetinin büyük ölçüde sağlandığı",
      "Ticareti canlandırmak için Fransa’ya kapitülasyon verildiği"
    ],
    questionHtml: "yorumlarından hangileri yapılabilir?",
    options: [
      { key: "A", text: "Yalnız II" },
      { key: "B", text: "I ve II" },
      { key: "C", text: "II ve III" },
      { key: "D", text: "I, II ve III" }
    ],
    answer: "B",
    explanation:
      "Haritada Mısır, Trablusgarp, Tunus, Cezayir ve (tâbi devlet olarak) Fas topraklarının Osmanlı kontrolünde olduğu görülmektedir (I doğru). Akdeniz kıyılarının büyük bölümü ve adalar Osmanlı hakimiyetindedir (II doğru). Ancak Fransa’ya kapitülasyon verilmesi haritadan çıkarılabilecek bir bilgi değildir (III çıkarılamaz)."
  },
  {
    id: "iz5-2",
    exam: 5,
    examLabel: "İzleme 5",
    number: 2,
    topic: "Yavuz Sultan Selim Dönemi Fetihleri",
    passage:
      "Yavuz Sultan Selim, 1514 yılında yapılan Çaldıran Savaşı’nda Safevileri, 1517 yılında yapılan Ridaniye Savaşı’nda ise Memlükleri yenerek Osmanlı Devleti’nin topraklarını genişletmiştir. Bu savaşlar sonucunda Osmanlı Devleti, Doğu ve Güneydoğu Anadolu’yu, Suriye’yi, Mısır’ı topraklarına katmış ve halifelik makamını ele geçirmiştir. Böylece Osmanlı Devleti hem siyasi hem de dini liderliğe sahip olmuştur.",
    passageStyle: "plain",
    questionHtml:
      "Bu bilgilere göre Yavuz Sultan Selim döneminde gerçekleştirilen fetihlerin aşağıdakilerden hangisine neden olduğu söylenebilir?",
    options: [
      { key: "A", text: "İslam dininde mezhep birliğinin sağlanmasına" },
      { key: "B", text: "İslam dünyasında ve dünya siyasetinde güçlü bir konuma gelinmesine" },
      { key: "C", text: "Batıdaki sınırlarının Orta Avrupa’ya kadar genişlemesine" },
      { key: "D", text: "İstimalet politikasının ilk kez uygulanmasına" }
    ],
    answer: "B",
    explanation:
      "Metinde Osmanlı Devleti’nin doğu ve güney yönünde genişlediği, halifelik makamını ele geçirerek hem siyasi hem de dinî liderliğe sahip olduğu belirtilmektedir. Bu gelişme, Osmanlı’nın İslam dünyasında ve dünya siyasetinde güçlü bir konuma gelmesini sağlamıştır."
  },
  {
    id: "iz5-3",
    exam: 5,
    examLabel: "İzleme 5",
    number: 3,
    topic: "Osmanlı Fetih Siyaseti",
    passage:
      "“Osmanlı fetih siyaseti sadece askeri başarıdan ibaret değildir. Bu siyasetin temelinde, fethedilen topraklarda yerel halklarla barış ve adalet esasları içinde yaşama, hoşgörü gösterme ve Türk-İslam nüfusunun bölgedeki varlığını güçlendirme yatmaktadır. Bu stratejik yaklaşım, Osmanlıların geniş toprakları kısa sürede kontrol altına almasını mümkün kılmıştır.”",
    passageSource:
      "Halil İnalcık, The Ottoman Empire: The Classical Age 1300-1600, Phoenix, 2000, s. 130 (Düzenlenmiştir)",
    passageStyle: "quote",
    questionHtml:
      "Verilen bu alıntıya göre Osmanlı Devleti’nin fetihler sonucu ele geçirdiği yerlerde kalıcı olmasını sağlayan uygulamalar arasında aşağıdakilerden hangisi <u>yer almaz</u>?",
    options: [
      { key: "A", text: "Saltanat yönetimi" },
      { key: "B", text: "İstimalet politikası" },
      { key: "C", text: "Adil yönetim" },
      { key: "D", text: "İskân siyaseti" }
    ],
    answer: "A",
    explanation:
      "Alıntıda geçen “hoşgörü gösterme” istimalet politikasını (B), “barış ve adalet esasları” adil yönetimi (C), “Türk-İslam nüfusunun bölgedeki varlığını güçlendirme” ise iskân siyasetini (D) ifade eder. Saltanat yönetiminden söz edilmemiştir."
  },
  {
    id: "iz5-4",
    exam: 5,
    examLabel: "İzleme 5",
    number: 4,
    topic: "Etkili İletişim ve Dinleme",
    image: "assets/iz5_q4.png",
    imageAlt: "Mustafa Kemal Atatürk’ün bir vatandaşı dikkatle dinlerken çekilmiş fotoğrafı",
    stemBefore:
      "Verilen görsele bakarak Mustafa Kemal Atatürk’ün etkili dinleme sırasında dikkat edilmesi gereken;",
    romanItems: [
      "Göz teması kurma",
      "Dikkatini karşısındaki kişiye verme",
      "Başka işlerle meşgul olmama"
    ],
    questionHtml: "unsurlarından hangilerini uyguladığı söylenebilir?",
    options: [
      { key: "A", text: "I ve II" },
      { key: "B", text: "I ve III" },
      { key: "C", text: "II ve III" },
      { key: "D", text: "I, II ve III" }
    ],
    answer: "D",
    explanation:
      "Görselde Atatürk’ün konuşan kişiyle doğrudan göz teması kurduğu (I), tüm dikkatini karşısındaki kişiye yönelttiği (II) ve başka işlerle meşgul olmadığı (III) açıkça görülmektedir."
  },
  {
    id: "iz5-5",
    exam: 5,
    examLabel: "İzleme 5",
    number: 5,
    topic: "Osmanlı Devlet Teşkilatlanması",
    passage:
      "Osmanlı Beyliği’nin kısa sürede devlet haline gelmesinde, Türk devlet geleneğinde yer alan teşkilatlanma yapısının uygulanması etkili olmuştur. Daha önce kurulmuş Türk-İslam devletlerinin yönetim anlayışları ve kurumları örnek alınarak Osmanlı yönetim sistemine uyarlanmıştır.",
    passageStyle: "note",
    questionHtml:
      "Aşağıdakilerden hangisi devlet teşkilatlanması alanında yapılan çalışmalar arasında <u>yer almaz</u>?",
    options: [
      { key: "A", text: "Divan teşkilatının kurulması" },
      { key: "B", text: "Vezir atamasının yapılması" },
      { key: "C", text: "Bizans İmparatorluğu ile savaşılması" },
      { key: "D", text: "Defterdarlık ve kazaskerlik gibi makamların oluşturulması" }
    ],
    answer: "C",
    explanation:
      "Divan teşkilatı, vezirlik, defterdarlık ve kazaskerlik doğrudan yönetim ve devlet teşkilatlanması kurumlarıdır. Bizans İmparatorluğu ile savaşılması ise teşkilatlanma değil, askerî mücadele/fetih faaliyetidir."
  },
  {
    id: "iz5-6",
    exam: 5,
    examLabel: "İzleme 5",
    number: 6,
    topic: "Rodos’un Fethi ve Deniz Politikası",
    passage:
      "Kanuni Sultan Süleyman 1522 yılında Rodos’u fethederek buradaki Saint Jean Şövalyeleri’nin varlığına son vermiştir. Rodos’un fethiyle Osmanlı Devleti’nin Doğu Akdeniz ticaret yolları üzerindeki denetimi güçlenmiştir. Bu durum Osmanlı Devleti’ne karşı Haçlı donanması oluşturulmasına ortam hazırlamıştır.",
    passageStyle: "card",
    questionHtml: "Verilen bilgilere göre aşağıdaki yargılardan hangisine ulaşılabilir?",
    options: [
      { key: "A", text: "Rodos’un alınmasıyla Ege Adaları fetihlerinin başladığına" },
      { key: "B", text: "Osmanlı Devleti’nin ticari çıkarlarının zedelendiğine" },
      { key: "C", text: "Osmanlı Devleti’nin batı yönündeki ilerleyişinin Avrupa tarafından durdurulduğuna" },
      { key: "D", text: "Avrupa ülkelerinin Osmanlı Devleti’ne karşı birlikte hareket ettiğine" }
    ],
    answer: "D",
    explanation:
      "Metnin son cümlesindeki “Osmanlı Devleti’ne karşı Haçlı donanması oluşturulmasına ortam hazırlamıştır” ifadesi, Avrupa ülkelerinin Osmanlı’ya karşı ittifak kurarak birlikte hareket ettiğini göstermektedir."
  },
  {
    id: "iz5-7",
    exam: 5,
    examLabel: "İzleme 5",
    number: 7,
    topic: "Osmanlı Deniz Hakimiyeti",
    passage:
      "Osmanlı Devleti, kara savaşlarında olduğu kadar denizlerdeki mücadelelerde de başarı göstermiştir. Fatih Sultan Mehmet döneminde Karadeniz hakimiyetinin, Kanuni Sultan Süleyman döneminde ise Akdeniz hakimiyetinin sağlanması denizlerdeki gücünü tartışmasız hale getirmiştir.",
    passageStyle: "info",
    questionHtml:
      "Osmanlı Devleti’nin denizlerde girdiği mücadelelerin amaçları arasında aşağıdakilerden hangisi <u>yer almaz</u>?",
    options: [
      { key: "A", text: "Okyanuslara açılarak yeni yerler keşfetmek" },
      { key: "B", text: "Hakim olduğu coğrafyada gücünü pekiştirmek" },
      { key: "C", text: "İpek ve Baharat Yollarını kontrol etmek" },
      { key: "D", text: "Kıyılarının güvenliğini sağlamak" }
    ],
    answer: "A",
    explanation:
      "Osmanlı’nın denizlerdeki mücadeleleri Karadeniz ve Akdeniz’de güvenliği sağlamak (D), İpek ve Baharat Yollarını kontrol etmek (C) ve bölgedeki hakimiyetini pekiştirmek (B) amaçlıdır. Okyanuslara açılarak yeni kıtalar/yerler keşfetmek (Coğrafi Keşifler) amaçlar arasında yer almaz."
  },
  {
    id: "iz5-8",
    exam: 5,
    examLabel: "İzleme 5",
    number: 8,
    topic: "Orhan Bey Dönemi Gelişmeleri",
    bulletItems: [
      "Çimpe Kalesi’nin alınması",
      "İznik’te ilk medresenin açılması",
      "Bursa’nın fethedilerek başkent yapılması",
      "Karesioğulları Beyliği’nin topraklarının alınması",
      "Yaya ve müsellem adıyla ilk düzenli ordunun kurulması"
    ],
    questionHtml:
      "Verilen gelişmelere dayanarak, Orhan Bey dönemi ile ilgili aşağıdakilerden hangisine <u>ulaşılamaz</u>?",
    options: [
      { key: "A", text: "Eğitim alanında çalışmalar yapıldığına" },
      { key: "B", text: "Devlet teşkilatlanmasına yönelik faaliyetler yürütüldüğüne" },
      { key: "C", text: "Anadolu Türk siyasi birliğinin sağlanmaya çalışıldığına" },
      { key: "D", text: "Bizans İmparatorluğu’na son verildiğine" }
    ],
    answer: "D",
    explanation:
      "İznik’te medrese açılması eğitime (A), Bursa’nın başkent yapılması ve düzenli ordu kurulması teşkilatlanmaya (B), Karesioğulları’nın alınması Anadolu Türk siyasi birliğine (C) kanıttır. Bizans İmparatorluğu’na ise Orhan Bey döneminde değil, Fatih Sultan Mehmet döneminde (1453) son verilmiştir."
  },
  {
    id: "iz5-9",
    exam: 5,
    examLabel: "İzleme 5",
    number: 9,
    topic: "Fatih Sultan Mehmet Dönemi",
    stemBefore: "Fatih Sultan Mehmet döneminde;",
    bulletItems: [
      "Mora Despotluğu ele geçirilmiş,",
      "Trabzon Rum İmparatorluğu’nun siyasi varlığına son verilmiştir."
    ],
    questionHtml: "Bu iki gelişmenin ortak amacı aşağıdakilerden hangisidir?",
    options: [
      { key: "A", text: "Karadeniz hakimiyetini sağlamak" },
      { key: "B", text: "Balkanlarda devletin siyasi varlığını güçlendirmek" },
      { key: "C", text: "Bizans İmparatorluğu’nun yeniden ortaya çıkmasını önlemek" },
      { key: "D", text: "Anadolu Türk siyasi birliğini sağlamak" }
    ],
    answer: "C",
    explanation:
      "Hem Mora Despotluğu hem de Trabzon Rum İmparatorluğu, Bizans hanedanı soyundan gelen yöneticilerin elindeydi. Fatih Sultan Mehmet bu iki devlete son vererek Bizans İmparatorluğu’nun yeniden dirilmesini kesin olarak önlemiştir."
  },
  {
    id: "iz5-10",
    exam: 5,
    examLabel: "İzleme 5",
    number: 10,
    topic: "Fransa’ya Verilen Kapitülasyonlar",
    passage:
      "Kanuni Sultan Süleyman, 1535 yılında Fransa ile bir antlaşma yaparak bu ülkeye kapitülasyonlar (ayrıcalıklar) tanımıştır. Bu ayrıcalıklarla Fransız tüccarlar Osmanlı limanlarında daha rahat ticaret yapabilmiş, vergilerde kolaylık elde etmiştir. Kanuni Sultan Süleyman Fransa’ya kapitülasyon vererek Coğrafi Keşifler sonucu uğranılan ekonomik zararı gidermeyi ve Fransa ile ekonomik alanda ilişkileri geliştirmeyi hedeflemiştir. Ancak zamanla bu ayrıcalıklar Osmanlı Devleti’nin ekonomik bağımsızlığını zedelemiştir.",
    passageStyle: "scroll",
    questionHtml:
      "Bu bilgilere göre Kanuni Sultan Süleyman’ın Fransa’ya kapitülasyon vermesinin amacı ve sonucu aşağıdakilerden hangisinde doğru olarak verilmiştir?",
    options: [
      {
        key: "A",
        pairs: [
          { label: "Amaç", value: "Fransa’dan askeri destek almak" },
          { label: "Sonuç", value: "Batı yönündeki savaşlarda Fransa’nın askeri gücünden yararlanılmıştır." }
        ]
      },
      {
        key: "B",
        pairs: [
          { label: "Amaç", value: "Avrupa devletleri arasında barışı sağlamak" },
          { label: "Sonuç", value: "Avrupalı devletler ile barış sürecine girilmiştir." }
        ]
      },
      {
        key: "C",
        pairs: [
          { label: "Amaç", value: "Akdeniz ticaretini canlandırmak" },
          { label: "Sonuç", value: "Zamanla Osmanlı ekonomisi olumsuz etkilenmiştir." }
        ]
      },
      {
        key: "D",
        pairs: [
          { label: "Amaç", value: "Osmanlı topraklarını genişletmek" },
          { label: "Sonuç", value: "Osmanlı Devleti’nin sınırları doğu yönünde genişlemiştir." }
        ]
      }
    ],
    answer: "C",
    explanation:
      "Kapitülasyonlar Coğrafi Keşiflerin ardından zayıflayan Akdeniz ticaretini canlandırmak ve ekonomik zararı gidermek amacıyla verilmiştir; ancak uzun vadede Osmanlı’nın ekonomik bağımsızlığını zedeleyerek ekonomiyi olumsuz etkilemiştir."
  },

  // ===================== İZLEME 6 =====================
  {
    id: "iz6-1",
    exam: 6,
    examLabel: "İzleme 6",
    number: 1,
    topic: "Mısır Seferi ve Halifelik",
    passage:
      "Yavuz Sultan Selim döneminde Osmanlı Devleti’ne düşmanca tavır sergileyen Memlüklerle Mercidabık ve Ridaniye savaşları yapılmış ve Osmanlı Devleti galip gelmiştir. Bu savaşların sonucunda Osmanlı padişahları artık halife ünvanını kullanmaya başlamıştır.",
    passageStyle: "info",
    stemBefore: "Verilen bilgiye dayanarak Osmanlı Devleti ile ilgili,",
    romanItems: [
      "İslam dünyasında siyasi ve dini otoritesi artmıştır.",
      "Teokratik yapısı güçlenmiştir.",
      "Tüm İslam coğrafyasına hakim olmuştur."
    ],
    questionHtml: "yargılarından hangilerine ulaşılabilir?",
    options: [
      { key: "A", text: "Yalnız I" },
      { key: "B", text: "I ve II" },
      { key: "C", text: "II ve III" },
      { key: "D", text: "I, II ve III" }
    ],
    answer: "B",
    explanation:
      "Halifelik ünvanının Osmanlı padişahlarına geçmesi İslam dünyasında siyasi ve dinî otoriteyi artırmış (I) ve dinî liderlikle birlikte devletin teokratik yapısını güçlendirmiştir (II). Ancak verilen bilgiden “tüm İslam coğrafyasına hakim olunduğu” çıkarılamaz (III yanlış)."
  },
  {
    id: "iz6-2",
    exam: 6,
    examLabel: "İzleme 6",
    number: 2,
    topic: "Osmanlı’nın Kuruluşunda Coğrafi Konum",
    passage:
      "Osmanlı Devleti’nin kuruluş yıllarında sahip olduğu coğrafi konum, onun kısa sürede büyümesinde etkili olmuştur. Osmanlılar Bizans İmparatorluğu gibi zayıflamakta olan bir gücün yanı başında ortaya çıkmış, aynı zamanda Anadolu’daki diğer Türk beylikleriyle rekabet edebilecek bir stratejik noktada bulunmuştur. Anadolu ile Balkanlar arasında köprü konumunda olmaları, farklı kültürlerle etkileşimi kolaylaştırmış ve ordunun seferlerini çeşitlendirmiştir. Ayrıca ticaret yollarına yakınlık, malî imkanları güçlendirmiştir. Bu durum, Osmanlı Devleti’nin hızlı bir şekilde gelişmesine ve genişlemesine katkı sağlamıştır.",
    passageStyle: "card",
    questionHtml:
      "Verilen bilgide Osmanlı Devleti’nin coğrafi konumunun aşağıdaki alanlardan hangisinin üzerindeki etkisinden söz <u>edilmemiştir</u>?",
    options: [
      { key: "A", text: "Ekonomik" },
      { key: "B", text: "Kültürel" },
      { key: "C", text: "Hukuki" },
      { key: "D", text: "Askeri" }
    ],
    answer: "C",
    explanation:
      "“Ticaret yollarına yakınlık, malî imkanları güçlendirmiştir” ifadesi ekonomik (A), “farklı kültürlerle etkileşim” kültürel (B), “ordunun seferlerini çeşitlendirmiştir” ifadesi askerî (D) alana aittir. Hukuki alandan söz edilmemiştir."
  },
  {
    id: "iz6-3",
    exam: 6,
    examLabel: "İzleme 6",
    number: 3,
    topic: "Kuruluş Dönemi ve Gaza Anlayışı",
    passage:
      "Osmanlı Devleti kurulduğu dönemde Anadolu’daki Türkmenlerin desteğini almıştır. Anadolu’da yer alan savaşçı Türk grupları alperenler, Osmanlı Devleti’nin Bizans’a yönelik fetihlerinde önemli rol oynamışlardır.",
    passageStyle: "info",
    questionHtml:
      "Anadolu Türkmenlerinin Osmanlı Devleti’ni desteklemelerinin nedeni aşağıdakilerden hangisiyle açıklanabilir?",
    options: [
      { key: "A", text: "Anadolu’nun en güçlü beyliği konumunda olmasıyla" },
      { key: "B", text: "Gaza ve cihat politikası ile fetihler yapmasıyla" },
      { key: "C", text: "Anadolu Türk siyasi birliğini sağlamak istemesiyle" },
      { key: "D", text: "İstimalet politikasını başarıyla uygulamasıyla" }
    ],
    answer: "B",
    explanation:
      "Osmanlı Beyliği ilk yıllarda diğer Türk beylikleriyle çatışmak yerine Bizans’a yönelik gaza ve cihat politikası izlemiş; bu anlayış Anadolu’daki Türkmenlerin ve alperenlerin Osmanlı safında toplanmasını sağlamıştır."
  },
  {
    id: "iz6-4",
    exam: 6,
    examLabel: "İzleme 6",
    number: 4,
    topic: "Osmanlı Fetih Politikası",
    questionHtml:
      "Aşağıdakilerden hangisi Osmanlı Devleti’nin fetih politikasının temel özellikleri arasında <u>yer almaz</u>?",
    options: [
      { key: "A", text: "Fethettiği bölgelerde halkın can ve mal güvenliğini sağlayarak onların devlete bağlılığını artırmak" },
      { key: "B", text: "Fethedilen bölgelerde iskân politikası uygulayarak Türk nüfusunun kalıcı hâle gelmesini sağlamak" },
      { key: "C", text: "Sahip olduğu topraklar üzerinde yaşayanların kültür birliğini sağlayacak hukuki düzenlemeler yapmak" },
      { key: "D", text: "Fethedilen yerlerde imar ve bayındırlık faaliyetleri sürdürüp Türk-İslam kültürünü yaymak" }
    ],
    answer: "C",
    explanation:
      "Osmanlı Devleti hoşgörü (istimalet) politikası gereği farklı din ve kültürden toplulukların kendi inanç ve kültürlerini özgürce yaşamasına izin vermiştir; tek tip kültür birliği (asimilasyon) oluşturacak hukuki zorlamalar yapmamıştır."
  },
  {
    id: "iz6-5",
    exam: 6,
    examLabel: "İzleme 6",
    number: 5,
    topic: "Preveze Deniz Zaferi (1538)",
    passage:
      "1538 yılında Osmanlı donanması ile Birleşik Haçlı donanması arasında Preveze açıklarında büyük bir deniz savaşı yapılmıştır. Osmanlı donanmasının başında Barbaros Hayreddin Paşa, Papa önderliğinde kurulan Birleşik Haçlı donanmasının başında ise Andrea Doria yer almıştır. Bu savaş sonunda Osmanlı donanması büyük bir zafer kazanmış, Akdeniz’de uzun yıllar sürecek bir Türk egemenliği kurulmuştur.",
    passageStyle: "plain",
    questionHtml:
      "Bu bilgilere göre Preveze Deniz Zaferi’nin Osmanlı Devleti açısından sonucu aşağıdakilerden hangisidir?",
    options: [
      { key: "A", text: "Topraklarını Avrupa yönünde genişletmesi" },
      { key: "B", text: "Papa’nın dini gücünü zayıflatması" },
      { key: "C", text: "Akdeniz’deki üstünlüğü ele geçirmesi" },
      { key: "D", text: "Hint Deniz Seferlerini başlatması" }
    ],
    answer: "C",
    explanation:
      "Metinde zaferin sonucunda “Akdeniz’de uzun yıllar sürecek bir Türk egemenliği kurulmuştur” denilmektedir. Bu da Akdeniz’deki üstünlüğün ele geçirildiğini açıkça gösterir."
  },
  {
    id: "iz6-6",
    exam: 6,
    examLabel: "İzleme 6",
    number: 6,
    topic: "Candaroğulları Beyliği’nin Alınması",
    questionHtml:
      "Fatih Sultan Mehmet döneminde Candaroğulları Beyliği’ne son verilmesinin amacı aşağıdakilerden hangisi <u>olamaz</u>?",
    options: [
      { key: "A", text: "Anadolu Türk siyasi birliğini sağlamak" },
      { key: "B", text: "Bizans İmparatorluğu’nun yeniden canlanmasını önlemek" },
      { key: "C", text: "Karadeniz hakimiyetini güçlendirmek" },
      { key: "D", text: "Anadolu yönünde topraklarını genişletmek" }
    ],
    answer: "B",
    explanation:
      "Candaroğulları, Kastamonu ve Sinop çevresinde kurulmuş bir Türk beyliğidir. Alınması Anadolu Türk siyasi birliğini, Karadeniz hakimiyetini ve Anadolu’da genişlemeyi amaçlar. Bizans’ın yeniden canlanmasını önleme amacı Trabzon Rum İmparatorluğu ve Mora Despotluğu için geçerlidir."
  },
  {
    id: "iz6-7",
    exam: 6,
    examLabel: "İzleme 6",
    number: 7,
    topic: "Sokollu Mehmet Paşa ve Süveyş Kanalı Projesi",
    passage:
      "Osmanlı sadrazamlarından Sokollu Mehmet Paşa, Coğrafi Keşiflerin ardından değişen ticaret yollarına karşı bir çözüm olarak Süveyş Kanalı Projesi’ni geliştirmiştir. Bu proje ile Akdeniz ile Kızıldeniz’i birleştirerek Avrupa’dan Hindistan’a uzanan ticaret yolları üzerinden yeniden kazanç sağlamayı amaçlamıştır. Ancak çeşitli nedenlerden dolayı proje hayata geçirilememiş ve kanal ancak 1869 yılında Avrupalılar tarafından açılmıştır. Buna rağmen Sokollu Mehmet Paşa’nın bu düşüncesi, onun ne kadar ileri görüşlü bir devlet adamı olduğunu göstermektedir.",
    passageStyle: "note",
    questionHtml: "Bu bilgilere göre aşağıdakilerden hangisine <u>ulaşılamaz</u>?",
    options: [
      { key: "A", text: "Osmanlı Devleti’nin Avrupa ülkeleriyle ticari ilişkilerini sona erdirmek istediğine" },
      { key: "B", text: "Osmanlı Devleti’nin deniz ticaretini geliştirmeyi amaçladığına" },
      { key: "C", text: "Sokollu Mehmet Paşa’nın ön görülü bir devlet adamı olduğuna" },
      { key: "D", text: "Coğrafi Keşiflerin olumsuz etkilerinin giderilmek istendiğine" }
    ],
    answer: "A",
    explanation:
      "Süveyş Kanalı Projesi Avrupa ile ticari ilişkileri sona erdirmek için değil, tam tersine Avrupa’dan Hindistan’a uzanan deniz ticaretini Osmanlı toprakları üzerinden canlandırmak ve Coğrafi Keşiflerin olumsuz etkisini gidermek için tasarlanmıştır."
  },
  {
    id: "iz6-8",
    exam: 6,
    examLabel: "İzleme 6",
    number: 8,
    topic: "İstanbul’un Fethi ve Sonuçları",
    passage:
      "İstanbul’un fethiyle birlikte Bizans İmparatorluğu sona ermiş ve Osmanlı Devleti imparatorluk kimliği kazanmıştır. İstanbul, Osmanlı Devleti’nin başkenti yapılarak kısa sürede siyasi, ekonomik ve kültürel bir merkez hâline gelmiştir. Fethin ardından Boğazlar üzerindeki denetimin Osmanlılara geçmesi, ticaret yollarını kontrol etme imkânı sağlamış ve devletin kıtalar arasındaki geçişini kolaylaştırmıştır.",
    passageStyle: "card",
    stemBefore: "Verilen bu bilgiye göre İstanbul’un fethi ile ilgili,",
    romanItems: [
      "Osmanlı Devleti’nin çok uluslu yapısı güçlenmiştir.",
      "İstanbul, Osmanlı Devleti’nin idari merkezi haline gelmiştir.",
      "Batı yönünde yeni fetihlere ortam hazırlamıştır."
    ],
    questionHtml: "yorumlarından hangileri yapılabilir?",
    options: [
      { key: "A", text: "Yalnız I" },
      { key: "B", text: "I ve II" },
      { key: "C", text: "II ve III" },
      { key: "D", text: "I, II ve III" }
    ],
    answer: "D",
    explanation:
      "Osmanlı’nın imparatorluk kimliği kazanması çok uluslu yapısının güçlendiğini (I), İstanbul’un başkent yapılması idari merkez hâline geldiğini (II), kıtalar arasındaki geçişin kolaylaşması ise Batı yönünde yeni fetihlere ortam hazırladığını (III) gösterir."
  },
  {
    id: "iz6-9",
    exam: 6,
    examLabel: "İzleme 6",
    number: 9,
    topic: "Osmanlı İmparatorluğu Harita Yorumlama",
    image: "assets/iz6_q9.png",
    imageAlt: "Osmanlı İmparatorluğu Toprakları Haritası",
    imageCaption: "Osmanlı İmparatorluğu",
    questionHtml:
      "Verilen haritaya bakarak Osmanlı Devleti ile ilgili aşağıdaki yargılardan hangisine <u>ulaşılamaz</u>?",
    options: [
      { key: "A", text: "Kutsal topraklar hakimiyeti altındadır." },
      { key: "B", text: "Egemenlik alanı üç kıtaya yayılmıştır." },
      { key: "C", text: "Karadeniz hakimiyeti tam olarak sağlanmıştır." },
      { key: "D", text: "Nüfusunun büyük bölümü Ortodoks Hristiyandır." }
    ],
    answer: "D",
    explanation:
      "Haritada Mekke, Medine ve Kudüs (kutsal topraklar) Osmanlı sınırları içindedir (A); topraklar Asya, Avrupa ve Afrika olmak üzere üç kıtaya yayılmıştır (B); Karadeniz kıyılarının tamamı Osmanlı hakimiyetindedir (C). Ancak siyasi haritadan nüfusun dinî dağılımına ulaşılamaz."
  },
  {
    id: "iz6-10",
    exam: 6,
    examLabel: "İzleme 6",
    number: 10,
    topic: "Dış Borçlar ve Düyûn-u Umumiye",
    passage:
      "Osmanlı Devleti, ilk dış borcunu 1854 yılında Kırım Savaşı’nda Rusya’ya karşı birlikte savaştığı İngiltere’den almıştır. Devletin bütçe açıkları ve buna bağlı olarak hazinenin borçlanma ihtiyacı bu tarihten sonra giderek artmıştır. Bir süre sonra Osmanlı Devleti aldığı borçları ödeyemeyince, alacakları olan devletler İstanbul’da Düyûn-u Umumiye İdaresi’ni kurarak Osmanlı Devleti’nin önemli gelir kaynaklarına el koymuştur.",
    passageStyle: "info",
    questionHtml:
      "Düyûn-u Umumiye İdaresinin kurulması Osmanlı Devleti ile ilgili aşağıdakilerden hangisini göstermektedir?",
    options: [
      { key: "A", text: "Ekonomik bağımsızlığının zedelendiğini" },
      { key: "B", text: "Devletin gelir kaynaklarının arttığını" },
      { key: "C", text: "Ekonomisinin güçlendiğini" },
      { key: "D", text: "Siyasi alanda güç kazandığını" }
    ],
    answer: "A",
    explanation:
      "Yabancı alacaklı devletlerin İstanbul’da Düyûn-u Umumiye İdaresi’ni kurarak Osmanlı Devleti’nin gelir kaynaklarına el koyması, devletin mali egemenliğinin ve ekonomik bağımsızlığının zedelendiğini gösterir."
  }
];
