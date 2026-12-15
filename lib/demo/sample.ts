import type { SampleSessionDTO } from "@/types/demo";
import type { TargetLang } from "@/types/plan";

/**
 * Sesi contoh statis untuk 3 bahasa (BR-DEMO-001).
 *
 * Fixture ini TIDAK pernah memanggil LLM dan TIDAK menulis ke database.
 * Isinya sudah dikurasi supaya terlihat seperti hasil sesi nyata.
 */
const EN_US: SampleSessionDTO = {
  isStaticSample: true,
  targetLang: "en-US",
  profile: {
    headline: "Siswi SMK Rekayasa Perangkat Lunak - Frontend Junior",
    summary:
      "Siswi kelas XII SMK RPL yang fokus pada frontend. Pernah PKL 3 bulan di sebuah studio produk digital dan membangun dashboard internal dengan React.",
    skills: ["React", "TypeScript", "JavaScript", "HTML", "CSS", "Figma"],
  },
  jobPosting: {
    roleTitle: "Frontend Engineering Intern",
    companyName: "PT Contoh Global",
    requirements: [
      "Dasar React dan JavaScript modern",
      "Mampu membuat layout responsif dengan CSS",
      "Pernah mengerjakan proyek nyata, minimal portofolio",
    ],
  },
  plan: {
    topics: [
      {
        index: 1,
        title: "Perkenalan & Motivasi",
        weight: 0.1,
        focus: "Latar belakang SMK dan alasan melamar",
      },
      {
        index: 2,
        title: "Proyek Teknis Utama",
        weight: 0.2,
        focus: "Komponen React pada dashboard PKL",
      },
      {
        index: 3,
        title: "Pemecahan Masalah",
        weight: 0.2,
        focus: "Debugging tampilan di layar kecil",
      },
      {
        index: 4,
        title: "Kolaborasi Tim",
        weight: 0.2,
        focus: "Kerja tim dan proses review kode",
      },
      {
        index: 5,
        title: "Adaptasi & Belajar Cepat",
        weight: 0.15,
        focus: "Teknologi baru dan cara belajar",
      },
      {
        index: 6,
        title: "Pertanyaan Balik & Penutup",
        weight: 0.15,
        focus: "Kesiapan magang dan pertanyaan untuk tim",
      },
    ],
    decisionTrace: {
      cvFactsUsed: [
        "Proyek dashboard internal saat PKL",
        "Skill React, TypeScript, dan Figma",
      ],
      jobRequirementsUsed: [
        "Dasar React dan JavaScript modern",
        "Layout responsif dengan CSS",
      ],
      rationaleId:
        "Slot 2 sampai 4 diisi proyek, debugging, dan kolaborasi karena tiga hal itu paling dekat dengan kebutuhan lowongan. Slot pembuka dan penutup tetap berbobot rendah.",
    },
  },
  report: {
    contentScore: 78,
    languageScore: 71,
    summaryId:
      "Jawabanmu sudah relevan dengan pertanyaan dan menyebut pengalaman PKL secara konkret. Yang perlu diperkuat adalah hasil terukur pada setiap contoh dan ketepatan tense saat bercerita.",
    topPriorities: [
      "Sebutkan hasil terukur (angka atau dampak) pada setiap contoh",
      "Gunakan past tense yang benar saat menceritakan proyek yang sudah selesai",
    ],
    pronunciationCard: {
      available: true,
      prosodyStatus: "available",
      priorityWords: [
        { word: "project", accuracyScore: 64, status: "needs_practice" },
        { word: "worked", accuracyScore: 71, status: "needs_practice" },
        { word: "deployment", accuracyScore: 78, status: "needs_practice" },
      ],
      noteId:
        "Fokuskan latihan pada bunyi /r/ di akhir kata dan tekanan suku kata pada kata panjang.",
    },
    turnsReview: [
      {
        turnNumber: 1,
        topicTitle: "Perkenalan & Motivasi",
        questionText:
          "Could you briefly introduce yourself and tell me why you're interested in this role?",
        answerText:
          "I am Rani, a final year student at SMK RPL. I want to work on React project because I like frontend.",
        contentFeedbackId:
          "Perkenalan sudah jelas. Tambahkan alasan yang lebih spesifik dan kaitkan dengan rekam jejakamu.",
        corrections: [
          {
            originalQuote: "I want to work on React project",
            suggestedFix: "I want to work on React projects",
            explanationId:
              "Kata 'project' di sini memakai bentuk jamak karena menyebut lebih dari satu proyek.",
          },
        ],
      },
      {
        turnNumber: 2,
        topicTitle: "Proyek Teknis Utama",
        questionText:
          "Tell me about the dashboard you built during your internship. What was your role?",
        answerText:
          "During my internship, I work on an internal dashboard using React and TypeScript. I built the chart component and the filter table.",
        contentFeedbackId:
          "Komponen yang dikerjakan disebut dengan jelas. Tambahkan masalah nyata dan dampaknya.",
        corrections: [
          {
            originalQuote: "I work on an internal dashboard",
            suggestedFix: "I worked on an internal dashboard",
            explanationId:
              "Karena kegiatan itu sudah selesai, gunakan past tense 'worked'.",
          },
        ],
      },
      {
        turnNumber: 3,
        topicTitle: "Pemecahan Masalah",
        questionText:
          "Tell me about a time you had to debug a problem. What did you do?",
        answerText:
          "Once the chart was slow on mobile. I check the console, then I find the problem was we render all data at once.",
        contentFeedbackId:
          "Alur debugging shown with jelas. Ucapkan hasilnya, misalnya waktu muat turun.",
        corrections: [
          {
            originalQuote: "I check the console, then I find",
            suggestedFix: "I checked the console, and then I found",
            explanationId:
              "Cerita ini terjadi di masa lalu, jadi kedua bagian memakai past tense.",
          },
        ],
      },
      {
        turnNumber: 4,
        topicTitle: "Kolaborasi Tim",
        questionText:
          "How do you usually work with other people on a project?",
        answerText:
          "I usually do the front-end part, and I help the backend team if they need something.",
        contentFeedbackId:
          "Jawabannya terlalu singkat. Sebutkan satu contoh konkret cara Anda bekerja sama.",
        corrections: [
          {
            originalQuote: "I usually do the front-end part",
            suggestedFix: "I usually take care of the front-end part",
            explanationId:
              "Frasa 'do the front-end part' terdengar kurang natural; 'take care of' lebih lazim dipakai.",
          },
        ],
      },
      {
        turnNumber: 5,
        topicTitle: "Adaptasi & Belajar Cepat",
        questionText:
          "Tell me about something new you had to learn recently.",
        answerText:
          "I learn TypeScript last semester because I want to be ready for internship. Now I use it every day.",
        contentFeedbackId:
          "Contoh belajar sudah jelas. Tambahkan cara belajar yang spesifik.",
        corrections: [
          {
            originalQuote: "I learn TypeScript last semester",
            suggestedFix: "I learned TypeScript last semester",
            explanationId:
              "Peristiwa sudah selesai, gunakan 'learned'. Bentuk 'I learn' berarti kebiasaan.",
          },
        ],
      },
      {
        turnNumber: 6,
        topicTitle: "Pertanyaan Balik & Penutup",
        questionText:
          "Do you have any questions for us?",
        answerText:
          "Yes, I have one question. How the team usually do code review, and what the first task for intern will be?",
        contentFeedbackId:
          "Pertanyaan yang diajukan relevan. Satu pertanyaan sudah cukup dan sebaiknya kalimatnya lebih rapi.",
        corrections: [
          {
            originalQuote: "How the team usually do code review",
            suggestedFix: "How does the team usually do code reviews?",
            explanationId:
              "Kalimat ini perlu kata tanya 'does' dan tanda tanya di akhir.",
          },
        ],
      },
    ],
  },
};


const DE_DE: SampleSessionDTO = {
  isStaticSample: true,
  targetLang: "de-DE",
  profile: {
    headline: "Schülerin der SMK Softwareentwicklung - Frontend Junior",
    summary:
      "Schülerin der 12. Klasse mit Fokus auf Frontend. Hat während eines dreimonatigen Praktikums ein internes Dashboard mit React gebaut.",
    skills: ["React", "TypeScript", "JavaScript", "HTML", "CSS", "Figma"],
  },
  jobPosting: {
    roleTitle: "Frontend Engineering Praktikum",
    companyName: "PT Contoh Global",
    requirements: [
      "Grundkenntnisse in React und modernem JavaScript",
      "Fähigkeit, responsive Layouts mit CSS umzusetzen",
      "Erfahrung mit echten Projekten, mindestens ein Portfolio",
    ],
  },
  plan: {
    topics: [
      {
        index: 1,
        title: "Vorstellung & Motivation",
        weight: 0.1,
        focus: "Hintergrund aus der SMK und Motivation für die Bewerbung",
      },
      {
        index: 2,
        title: "Technisches Hauptprojekt",
        weight: 0.2,
        focus: "React-Komponenten im Dashboard",
      },
      {
        index: 3,
        title: "Problemlösung",
        weight: 0.2,
        focus: "Fehlersuche bei der Darstellung auf kleinen Bildschirmen",
      },
      {
        index: 4,
        title: "Teamarbeit",
        weight: 0.2,
        focus: "Zusammenarbeit und Code-Review",
      },
      {
        index: 5,
        title: "Anpassung & schnelles Lernen",
        weight: 0.15,
        focus: "Neue Technologien und Lernweise",
      },
      {
        index: 6,
        title: "Rückfragen & Abschluss",
        weight: 0.15,
        focus: "Bereitschaft zum Praktikum und Fragen an das Team",
      },
    ],
    decisionTrace: {
      cvFactsUsed: [
        "Internes Dashboard während des Praktikums",
        "Kenntnisse in React, TypeScript und Figma",
      ],
      jobRequirementsUsed: [
        "Grundkenntnisse in React und modernem JavaScript",
        "Responsive Layouts mit CSS",
      ],
      rationaleId:
        "Slot 2 bis 4 behandeln Projekt, Fehlersuche und Teamarbeit, weil diese Themen den Anforderungen der Stelle am nächsten liegen. Einleitung und Abschluss behalten ein niedrigeres Gewicht.",
    },
  },
  report: {
    contentScore: 74,
    languageScore: 68,
    summaryId:
      "Deine Antworten beziehen sich auf echte Erfahrungen und sind für die Fragen relevant. Verstärken kannst du die Ergebnisse mit konkreten Zahlen und die Zeiten bei Erzählungen.",
    topPriorities: [
      "Nenne bei jedem Beispiel ein messbares Ergebnis (Zahl oder Wirkung)",
      "Nutze beim Erzählen von Vergangenem konsequent das Präteritum",
    ],
    pronunciationCard: {
      available: false,
      prosodyStatus: "not_available",
      priorityWords: [],
      noteId:
        "Für Deutsch ist die Aussprachebewertung noch nicht verfügbar. Nutze die korrigierten Sätze als Lernmaterial.",
    },
    turnsReview: [
      {
        turnNumber: 1,
        topicTitle: "Vorstellung & Motivation",
        questionText:
          "Können Sie sich bitte kurz vorstellen und sagen, warum Sie sich für diese Stelle interessieren?",
        answerText:
          "Ich bin Rani, Schülerin der 12. Klasse. Ich möchte mit React arbeiten, weil ich Frontend mag.",
        contentFeedbackId:
          "Die Vorstellung ist klar. Ergänze einen konkreteren Grund und verknüpfe ihn mit deinem bisherigen Werdegang.",
        corrections: [
          {
            originalQuote: "Ich möchte mit React arbeiten",
            suggestedFix: "Ich möchte an React-Projekten arbeiten",
            explanationId:
              "'mit React arbeiten' klingt etwas ungenau; 'an React-Projekten arbeiten' ist präziser.",
          },
        ],
      },
      {
        turnNumber: 2,
        topicTitle: "Technisches Hauptprojekt",
        questionText:
          "Erzählen Sie von dem Dashboard, das Sie während Ihres Praktikums gebaut haben. Was war Ihre Aufgabe?",
        answerText:
          "Während meines Praktikums habe ich ein internes Dashboard mit React gebaut. Ich war zuständig für die Chart-Komponente und die Filtertabelle.",
        contentFeedbackId:
          "Die übernommenen Komponenten sind klar benannt. Ergänze das konkrete Problem und die Wirkung.",
        corrections: [
          {
            originalQuote: "Ich war zuständig für die Chart-Komponente",
            suggestedFix: "Ich war für die Chart-Komponente zuständig",
            explanationId:
              "Die Satzbetontung ist in der Mitte des Satzes im Deutschen idiomatischer.",
          },
        ],
      },
      {
        turnNumber: 3,
        topicTitle: "Problemlösung",
        questionText:
          "Erzählen Sie von einem Fehler, den Sie beheben mussten. Was haben Sie getan?",
        answerText:
          "Einmal war das Chart auf dem Handy langsam. Ich habe die Konsole geprüft, dann habe ich das Problem gefunden.",
        contentFeedbackId:
          "Der Ablauf der Fehlersuche ist gut dargestellt. Nennen Sie das Ergebnis, zum Beispiel die kürzere Ladezeit.",
        corrections: [
          {
            originalQuote: "Ich habe die Konsole geprüft",
            suggestedFix: "Ich habe die Konsole überprüft",
            explanationId:
              "'etwas prüfen' wird im Deutschen mit dem Präfix 'über-' geschrieben.",
          },
        ],
      },
      {
        turnNumber: 4,
        topicTitle: "Teamarbeit",
        questionText:
          "Wie arbeiten Sie normalerweise mit anderen Personen an einem Projekt zusammen?",
        answerText:
          "Ich mache meistens den Frontend-Teil und ich helfe dem Backend-Team, wenn sie etwas brauchen.",
        contentFeedbackId:
          "Die Antwort ist zu kurz. Nenne ein konkretes Beispiel für die Zusammenarbeit.",
        corrections: [
          {
            originalQuote: "Ich mache meistens den Frontend-Teil",
            suggestedFix: "Ich übernehme meistens den Frontend-Teil",
            explanationId:
              "'etwas machen' klingt umgangssprachlich; 'übernehmen' ist die passendere Form.",
          },
        ],
      },
      {
        turnNumber: 5,
        topicTitle: "Anpassung & schnelles Lernen",
        questionText:
          "Erzählen Sie von etwas Neuem, das Sie zuletzt lernen mussten.",
        answerText:
          "Letztes Semester habe ich TypeScript gelernt, weil ich bereit für das Praktikum sein wollte. Jetzt benutze ich es jeden Tag.",
        contentFeedbackId:
          "Das Beispiel ist klar. Beschreibe noch, wie du konkret gelernt hast.",
        corrections: [
          {
            originalQuote: "weil ich bereit für das Praktikum sein wollte",
            suggestedFix: "weil ich auf das Praktikum vorbereitet sein wollte",
            explanationId:
              "'bereit für etwas sein' ist möglich; 'auf etwas vorbereitet sein' ist die üblichere Formulierung.",
          },
        ],
      },
      {
        turnNumber: 6,
        topicTitle: "Rückfragen & Abschluss",
        questionText: "Haben Sie noch Fragen an uns?",
        answerText:
          "Ja, ich habe eine Frage. Wie macht das Team normalerweise Code-Review, und was wird die erste Aufgabe für die Praktikantin?",
        contentFeedbackId:
          "Deine Frage passt gut. Eine Frage reicht, und der Satz sollte etwas glatter sein.",
        corrections: [
          {
            originalQuote: "Wie macht das Team normalerweise Code-Review",
            suggestedFix: "Wie macht das Team normalerweise Code-Reviews?",
            explanationId:
              "Der Gebrauch des Plurals 'Code-Reviews' passt besser, und am Satzende fehlt noch ein Fragezeichen.",
          },
        ],
      },
    ],
  },
};

const JA_JP: SampleSessionDTO = {
  isStaticSample: true,
  targetLang: "ja-JP",
  profile: {
    headline: "ソフトウェア開発科 3年生 - フロントエンド",
    summary:
      "ソフトウェア開発科の3年生。3ヶ月の企業実習でReactを使った社内ダッシュボードを制作しました。",
    skills: ["React", "TypeScript", "JavaScript", "HTML", "CSS", "Figma"],
  },
  jobPosting: {
    roleTitle: "フロントエンドエンジニアリング インターン",
    companyName: "PT Contoh Global",
    requirements: [
      "Reactとモダンジャバascriptの基礎知識",
      "CSSでレスポンシブなレイアウトを組めること",
      "実践的なプロジェクト経験とポートフォリオ",
    ],
  },
  plan: {
    topics: [
      {
        index: 1,
        title: "自己紹介と応募理由",
        weight: 0.1,
        focus: "学校の背景と応募の理由",
      },
      {
        index: 2,
        title: "主要な技術プロジェクト",
        weight: 0.2,
        focus: "実習のダッシュボードで使ったReactコンポーネント",
      },
      {
        index: 3,
        title: "問題解決",
        weight: 0.2,
        focus: "小さい画面での表示崩れをデバッグした経験",
      },
      {
        index: 4,
        title: "チーム協業",
        weight: 0.2,
        focus: "チームワークとコードレビュー",
      },
      {
        index: 5,
        title: "適応と速く学ぶ姿勢",
        weight: 0.15,
        focus: "新しい技術との出会いと学び方",
      },
      {
        index: 6,
        title: "逆質問と締め",
        weight: 0.15,
        focus: "インターンへの準備とチームへの質問",
      },
    ],
    decisionTrace: {
      cvFactsUsed: [
        "実習で制作した社内ダッシュボード",
        "React、TypeScript、Figmaのスキル",
      ],
      jobRequirementsUsed: [
        "Reactとモダンジャバascriptの基礎知識",
        "CSSでレスポンシブなレイアウトを組めること",
      ],
      rationaleId:
        "スロット2から4はプロジェクト、デバッグ、協業を置き、募集要項に最も近い内容にします。導入と締めの重みは低く保ちます。",
    },
  },
  report: {
    contentScore: 72,
    languageScore: 70,
    summaryId:
      "回答は質問に沿っていて、実務の経験を具体的に話せています。成果の数字を一つずつ示すことと、落ち着いた言い回しにする点を伸ばしましょう。",
    topPriorities: [
      "各事例に数値や効果（成果）を具体的に示す",
      "仕事の話では「〜ました」を使い、実際の出来事を説明する",
    ],
    pronunciationCard: {
      available: false,
      prosodyStatus: "not_available",
      priorityWords: [],
      noteId:
        "日本語の発音評価はまだ利用できません。修正された文をそのまま学習題材にしてください。",
    },
    turnsReview: [
      {
        turnNumber: 1,
        topicTitle: "自己紹介と応募理由",
        questionText:
          "自己紹介と、この求人に応募した理由を教えてください。",
        answerText:
          "私はソフトウェア開発科の3年生です。フロントエンドに興味があるので、Reactを使った仕事をしたいです。",
        contentFeedbackId:
          "自己紹介は明確です。応募理由をもっと具体的に、経歴とつなげて話しましょう。",
        corrections: [
          {
            originalQuote: "フロントエンドに興味があるので",
            suggestedFix: "フロントエンドに興味があるため",
            explanationId:
              "日本語では「〜があるので」で文を終えると不自然です。理由の後は「〜ためです」か「〜ので、〜します」の形にします。",
          },
        ],
      },
      {
        turnNumber: 2,
        topicTitle: "主要な技術プロジェクト",
        questionText:
          "実習で作ったダッシュボードについて、自分の役割を教えてください。",
        answerText:
          "実習のとき、ReactとTypeScriptを使って社内ダッシュボードを作りました。チャートコンポーネントとフィルター表を担当しました。",
        contentFeedbackId:
          "担当したコンポーネントは明確です。遇到了問題と、その影響も一緒に加えましょう。",
        corrections: [
          {
            originalQuote: "社内ダッシュボードを作りました",
            suggestedFix: "社内ダッシュボードを開発しました",
            explanationId:
              "この場面では「作りました」よりも業務を示す「開発しました」のほうが自然です。",
          },
        ],
      },
      {
        turnNumber: 3,
        topicTitle: "問題解決",
        questionText:
          "不具合を直した経験と、そのときに行ったことを教えてください。",
        answerText:
          "あるとき、チャートがスマートフォンで遅くなったことがあります。コンソールを確認して、すべてのデータを一度に描画していたのが原因だと分かりました。",
        contentFeedbackId:
          "デバッグの流れは明確です。読み込み時間が 얼마나短くなったかなど、結果を足しましょう。",
        corrections: [
          {
            originalQuote: "すべてのデータを一度に描画していた",
            suggestedFix: "すべてのデータを一度に描画していました",
            explanationId:
              "説明は完了した動作なので「描画していました」になります。動作の結果まで述べると文が自然になります。",
          },
        ],
      },
      {
        turnNumber: 4,
        topicTitle: "チーム協業",
        questionText:
          "プロジェクトでは通常、どのように他の人と進めますか。",
        answerText:
          "私はフロントエンドを担当していて、バックエンドのチームが必要としたときに手伝っています。",
        contentFeedbackId:
          "回答が短すぎます。協業した具体的な場面を一つ挙げましょう。",
        corrections: [
          {
            originalQuote: "バックエンドのチームが必要としたときに手伝っています",
            suggestedFix: "バックエンドのチームから依頼されたときに手伝っています",
            explanationId:
              "「必要としたとき」は文法的に可能ですが、「依頼されたとき」のほうが実際の仕事の状況に近く自然です。",
          },
        ],
      },
      {
        turnNumber: 5,
        topicTitle: "適応と速く学ぶ姿勢",
        questionText:
          "最近、新しく及应用した技術について教えてください。",
        answerText:
          "前期にTypeScriptを学びました。インターンシップで使う技術だったため、先に学習しておきました。今は毎日使っています。",
        contentFeedbackId:
          "学習した内容は明確です。学び方の具体的な手順も加えると、より説得力が増します。",
        corrections: [
          {
            originalQuote: "前期にTypeScriptを学びました",
            suggestedFix: "前期にTypeScriptを独学しました",
            explanationId:
              "「学びました」だけでなく「独学しました」のように学び方を示すほうが具体的な回答になります。",
          },
        ],
      },
      {
        turnNumber: 6,
        topicTitle: "逆質問と締め",
        questionText: "質問はありますか。",
        answerText:
          "はい、一つあります。チームのコードレビューは通常どのように行っていますか。インターン最初のタスクは何ですか。",
        contentFeedbackId:
          "質問は適当です。質問は一つにして、文章をより整えましょう。",
        corrections: [
          {
            originalQuote: "チームのコードレビューは通常どのように行っていますか",
            suggestedFix: "チームのコードレビューは通常どのように進めていますか？",
            explanationId:
              "この文は「どのように進めていますか」のほうが、「行っていますか」より自然な業務表現です。",
          },
        ],
      },
    ],
  },
};

const SAMPLES: Record<TargetLang, SampleSessionDTO> = {
  "en-US": EN_US,
  "de-DE": DE_DE,
  "ja-JP": JA_JP,
};

/**
 * Ambil fixture sesi contoh sesuai bahasa target.
 *
 * Tidak pernah menyentuh database dan tidak pernah memanggil LLM
 * (BR-DEMO-001).
 */
export function getSampleSession(targetLang: TargetLang): SampleSessionDTO {
  return SAMPLES[targetLang] ?? EN_US;
}

export const SAMPLE_LANGUAGES: TargetLang[] = ["en-US", "de-DE", "ja-JP"];

