// Official samples and instructions checked on 2026-12-13.
// TCF Canada: https://www.france-education-international.fr/test/tcf-canada
// TEF Canada: https://www.lefrancaisdesaffaires.fr/candidat/test-evaluation-francais/tef-canada/passation/
window.testStrategy = [
  {
    listen: {
      format: '35 分鐘，39 題四選一。每段錄音只播一次，聽完內容先聽到問題。題目由淺入深。',
      method: [
        '開頭先認清邊個同邊個講緊嘢。聽到 ici le cabinet dentaire，就預期係牙醫診所聯絡病人。',
        '記住最後落實嘅安排。聽到 mardi… finalement jeudi，就喺心入面將星期二改做星期四。',
        '聽清楚問原因、時間定行動。答完先重播核對，講出令你改變答案嗰幾個字。'
      ],
      traps: [
        '聽到選項入面嘅字就即刻揀，容易漏咗後面嘅否定或更正。',
        '一邊逐句譯一邊聽，容易錯過最後嘅問題。先掌握人物、目的同結果。'
      ],
      frames: [
        ['Je vous appelle au sujet de…', '「打畀你係想講……」後面係來電原因。'],
        ['Il était prévu de…', '「原本打算……」留意之後有冇改動。'],
        ['Le rendez-vous est reporté au…', '「預約延至……」認清新日期。'],
        ['Que doit faire la personne ?', '「佢需要做咩？」搵對方要求嘅行動。']
      ],
      url: 'https://www.france-education-international.fr/test/exemples-epreuves-tcf#comprehension-orale'
    },
    read: {
      format: '60 分鐘，39 題四選一。由短訊、告示逐步去到新聞同評論，較長嘅文章會考作者立場同言外之意。',
      method: [
        '先讀問題。見到 Dans quel but 就搵目的，見到 Selon l’auteur 就搵作者本人嘅睇法。',
        '喺文中搵一句證據，再揀同義講法。譬如 l’accès est gratuit 即係 on ne paie pas pour entrer。',
        '練習時用約 1 分鐘做一條短題，留多啲時間畀長文。改錯時逐個指出其餘選項錯喺邊。'
      ],
      traps: [
        'ne… que 解「只限」。例如 le musée n’ouvre que le dimanche，即係博物館只喺星期日開。',
        '文章引述受訪者嘅意見，作者自己可能有保留。留意 pourtant 後面邊個發表觀點。'
      ],
      frames: [
        ['À compter du…', '「由……起」搵生效日期。'],
        ['À l’exception de…', '「除咗……之外」搵唔適用嘅人或情況。'],
        ['À condition de…', '「條件係……」搵必要條件。'],
        ['L’auteur remet en cause…', '「作者質疑……」留意佢畀咗咩反例。']
      ],
      url: 'https://www.france-education-international.fr/test/exemples-epreuves-tcf#comprehension-ecrite'
    },
    speak: {
      format: '面談共 12 分鐘。任務 1 即場回答 2 分鐘。任務 2 準備 2 分鐘，再互動 3 分 30 秒。任務 3 即場表達意見 4 分 30 秒。',
      method: [
        '任務 1 每次先直接回答，再補一個細節。講完住邊區，可以講點解揀嗰度住。',
        '任務 2 用準備時間諗幾組問題，例如費用、時段同取消安排。聽到周末滿額，就追問平日夜晚。',
        '任務 3 先表態，講兩個理由同實例，回應一個相反觀點再總結。重聽練習錄音，搵出邊個理由欠例子。'
      ],
      traps: [
        '任務 1 背一大段自我介紹，容易答非所問。先聽清楚考官問咩。',
        '任務 2 淨係等考官發問，會錯過主動索取資料嘅機會。'
      ],
      frames: [
        ['J’habite à… depuis…', '講住邊度同住咗幾耐。'],
        ['Pourriez-vous me préciser… ?', '禮貌咁請對方補充資料。'],
        ['Si j’ai bien compris,… c’est bien ça ?', '用自己嘅說話確認安排。'],
        ['Je comprends que… Cela dit,…', '先回應另一方考慮，再帶出自己立場。']
      ],
      url: 'https://www.france-education-international.fr/test/exemples-epreuves-tcf#expression-orale'
    },
    write: {
      format: '60 分鐘內順序做晒 3 題。任務 1 寫訊息 60 至 120 詞。任務 2 敘事加評論 120 至 150 詞。任務 3 比較兩方觀點再表態 120 至 180 詞。',
      method: [
        '建議用 15 分鐘做任務 1。先確認寫畀邊個，再逐項回應，例如地點、時間、交通同分工。',
        '用 20 分鐘做任務 2。用 il pleuvait 交代背景、on a décidé de… 講發展，再寫你有咩體會。',
        '留 25 分鐘做任務 3。按官方樣題，先用 40 至 60 詞改寫兩方意見，再用 80 至 120 詞表態、舉例同解釋。'
      ],
      traps: [
        '漏題、離題或超出字數上下限，都有可能令寫作評為未達 A1。每題交卷前都要數詞。',
        '唔好照抄原文或背誦範文。按空格分詞，c’est-à-dire 算一個詞。'
      ],
      frames: [
        ['Je vous écris pour…', '正式訊息開頭講目的。'],
        ['Ce qui m’a le plus surpris, c’est…', '敘事之後講印象最深嘅事。'],
        ['Les uns estiment que… tandis que les autres…', '用中立語氣比較兩方觀點。'],
        ['À mon avis,… Prenons l’exemple de…', '表態之後用具體例子支持。']
      ],
      url: 'https://www.france-education-international.fr/document/tcf-tp-qc-ca-exemple-epreuve-ee'
    }
  },
  {
    listen: {
      format: '40 分鐘，40 題四選一。播放前有幾秒睇題目，每段只播一次，要即場揀答案，唔可以返轉頭或做筆記。',
      method: [
        '播之前睇問題同選項有咩分別。如果四個都係價錢，就集中聽原價、折扣同最後要畀幾多。',
        '聽到兩個人物就分開記佢哋嘅立場。譬如職員提出延期，顧客可能要求退款。',
        '限時揀最有證據嘅選項。練完一組先睇文字稿，將錯因分做聽漏連音、唔識詞、誤解轉折，再針對重聽。'
      ],
      traps: [
        '螢幕頁數包括指示頁，唔等於題數。唔好用頁碼估仲剩幾多題。',
        '答錯同留空都係零分。卡住時排除明顯錯嘅選項，揀完就專心聽下一題。'
      ],
      frames: [
        ['Au départ, on pensait que…', '「起初以為……」之後可能推翻原先想法。'],
        ['Ce qui pose problème, c’est…', '「問題在於……」留意真正障礙。'],
        ['Vous n’avez plus besoin de…', '「你唔再需要……」某項要求已取消。'],
        ['En fin de compte,…', '「結果……」聽最終決定。']
      ],
      url: 'https://www.lefrancaisdesaffaires.fr/candidat/test-evaluation-francais/tef-canada/passation/'
    },
    read: {
      format: '60 分鐘，40 題四選一。電腦答題，可以喺閱讀部分自由轉題。每題答啱得 1 分，答錯或漏答得 0 分。',
      method: [
        '平均每題約 90 秒。短告示先搵人物、日期同限制，難題先揀暫定答案，最後留幾分鐘返去核對。',
        '做填空題時將選項代入前後句。前句講落雨，後句講活動照舊，就要搵 pourtant 呢類轉折詞。',
        '遇到長文先分清事實同評論。用一句法文概括每段，再用原句證據排除範圍太闊嘅選項。'
      ],
      traps: [
        'certains 只係部分人，選項寫 tous 就擴大咗範圍。留意數量同程度有冇改變。',
        '見到同一個關鍵詞就揀，可能將「計劃推出」誤讀成「已經實施」。'
      ],
      frames: [
        ['Sous réserve de disponibilité', '「視乎仲有冇位」並無保證。'],
        ['Faute de…', '「因為缺乏……」指出未能成事嘅原因。'],
        ['L’entreprise envisage de…', '「公司考慮……」仍然係計劃。'],
        ['Rien ne permet d’affirmer que…', '「未有足夠證據斷定……」留意結論嘅限制。']
      ],
      url: 'https://www.lefrancaisdesaffaires.fr/candidat/test-evaluation-francais/tef-canada/preparation/'
    },
    speak: {
      format: '面談共 15 分鐘，唔可以用筆記。A 部分用 5 分鐘模擬打電話查詢，問約 10 條問題。B 部分用 10 分鐘向朋友介紹活動或提議，再說服對方。',
      method: [
        'A 部分先講來電原因，再按廣告未講清楚嘅地方發問。例如寫咗包器材，就追問要唔要畀按金。',
        'B 部分先連結朋友嘅需要。對方想慳錢，就解釋費用包啲咩，舉一個同平時開支比較嘅例子。',
        '請拍檔輪流話「太貴」「冇時間」「冇經驗」。每次先認同顧慮，再提方案同問對方點睇。'
      ],
      traps: [
        '查詢職員一般用 vous，同朋友傾一般用 tu。唔好兩部分都照用正式書面語。',
        'B 部分淨係照讀廣告會欠缺互動。聽到新反對理由，就要改變說法。'
      ],
      frames: [
        ['Je vous appelle au sujet de votre annonce pour…', '向職員交代想查詢邊一則廣告。'],
        ['Qu’est-ce qui est compris dans ce tarif ?', '追問價錢包啲咩。'],
        ['Tu m’avais dit que tu voulais…', '由朋友提過嘅需要引入建議。'],
        ['Je vois ce qui te gêne. Et si on… ?', '回應顧慮，再用未完成過去式提議，例如 Et si on essayait samedi ?']
      ],
      url: 'https://www.lefrancaisdesaffaires.fr/wp-content/uploads/2024/10/tef-exemples-epreuve-eo.pdf'
    },
    write: {
      format: '兩部分分開計時。A 部分 25 分鐘，分段續寫新聞，最少 80 詞。B 部分 35 分鐘，寫信畀報館表達立場，最少 200 詞，發展至少 3 個論點。',
      method: [
        'A 部分先對準原文人物、地點同時間。由發現經過寫到現場反應，再寫後續，例如失物點樣物歸原主。',
        'B 部分先捉住題目限制詞。例如題目話全部撥款畀大型活動，就從全年服務、新人機會同交通三方面回應。',
        '每個論點用理由加例子支持。練習時每部分預留約 3 分鐘，檢查詞數、動詞時態、性數配合同重音符號。'
      ],
      traps: [
        'A 部分重抄新聞開頭，會浪費時間。由下一件事寫起，續寫內容本身要夠 80 詞。',
        '兩部分時間唔可以互相調配。B 部分要有三個唔同理由，同一個觀點舉三次例子唔夠。'
      ],
      frames: [
        ['D’après les témoins,…', '新聞續寫時交代目擊者講法。'],
        ['Le lendemain, les responsables ont annoncé que…', '接住寫第二日嘅發展。'],
        ['Je souhaite réagir à votre article sur…', '讀者來函開頭點明議題。'],
        ['Certes,… Toutefois,…', '先承認另一面有道理，再解釋自己嘅保留。']
      ],
      url: 'https://www.lefrancaisdesaffaires.fr/wp-content/uploads/2024/10/tef-exemples-epreuve-ee.pdf'
    }
  }
]
