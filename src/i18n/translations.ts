export type Locale = 'th' | 'en' | 'zh';

export interface TranslationBundle {
  meta: {
    title: string;
    htmlLang: string;
    numberLocale: string;
  };
  nav: {
    ariaLabel: string;
    home: string;
    scanner: string;
    splitSheet: string;
    guide: string;
    analytics: string;
    contactUs: string;
  };
  footer: {
    left: string;
    right: string;
    termsBtn: string;
  };
  tosModal: {
    eyebrow: string;
    title: string;
    subtitle: string;
    closeAria: string;
    acknowledgeBtn: string;
    sections: Array<{
      heading: string;
      body: string;
    }>;
  };
  contactModal: {
    title: string;
    subtitle: string;
    closeAria: string;
    emailLabel: string;
    founderBadge: string;
    copyEmail: string;
    copiedEmail: string;
    sendEmail: string;
    youtubeLabel: string;
    youtubeBadge: string;
    openYoutube: string;
  };
  apiErrors: {
    serverErrorPrefix: string;
    invalidResponse: string;
    timeout: string;
    networkError: string;
  };
  welcome: {
    ariaLabel: string;
    headline: string;
    subtitle: string;
    cta: string;
  };
  home: {
    eyebrowBrand: string;
    eyebrowAudience: string;
    heroTitle: string;
    heroSubtitle: string;
    ctaScanner: string;
    ctaSplitSheet: string;
    ctaGuide: string;
    section1Label: string;
    section1Title: string;
    section1Body: string;
    painPoints: [
      { title: string; body: string },
      { title: string; body: string },
      { title: string; body: string },
    ];
    section2Label: string;
    section2Title: string;
    tool1Tag: string;
    tool1Time: string;
    tool1Title: string;
    tool1BodyPrefix: string;
    tool1BodyHighlight: string;
    tool1BodySuffix: string;
    tool1Cta: string;
    toolGuideLink: string;
    tool2Tag: string;
    tool2Title: string;
    tool2Body: string;
    tool2Cta: string;
    guideSectionLabel: string;
    guideTitle: string;
    guideSubtitle: string;
    guideTabs: {
      scanner: string;
      splitSheet: string;
      tips: string;
    };
    guideScanner: {
      step1Tag: string;
      step1Title: string;
      step1Intro: string;
      step1Point1Label: string;
      step1Point1Text: string;
      step1Point2Label: string;
      step1Point2TextBefore: string;
      step1Point2Highlight: string;
      step1Point2TextAfter: string;
      preview1Caption: string;
      preview1Badge1: string;
      preview1DropText: string;
      preview1Badge2: string;
      preview1Chip1: string;
      preview1Chip2: string;
      step2Tag: string;
      step2Title: string;
      step2BodyPrefix: string;
      step2Time: string;
      step2BodySuffix: string;
      preview2Caption: string;
      preview2Badge: string;
      preview2Button: string;
      step3Tag: string;
      step3Title: string;
      step3Bullets: [
        { label: string; text: string },
        { label: string; text: string },
        { label: string; text: string },
        { label: string; text: string },
      ];
      preview3Caption: string;
      preview3Status: string;
      preview3Verdict: string;
      preview3ScoreLabel: string;
      preview3RedTitle: string;
      preview3RedCount: string;
      preview3RedItem: string;
      preview3RedImpact: string;
      step4Tag: string;
      step4Title: string;
      step4Body1: string;
      step4Highlight1: string;
      step4Body2: string;
      step4Highlight2: string;
      step4Body3: string;
      preview4Caption: string;
      preview4CounterTitle: string;
      preview4Old: string;
      preview4New: string;
      preview4EmailTitle: string;
      preview4CopyBtn: string;
      preview4EmailBody: string;
    };
    guideSplit: {
      step1Tag: string;
      step1Title: string;
      step1Bullets: [
        { label: string; text: string },
        { label: string; textBefore: string; highlight: string; textAfter: string },
        { label: string; textBefore: string; highlight: string; textAfter: string },
      ];
      preview1Caption: string;
      preview1Header: string;
      preview1SplitBtn: string;
      preview1AddBtn: string;
      preview1PubValid: string;
      preview1MasterInvalid: string;
      preview1HintPrefix: string;
      preview1HintGreen: string;
      preview1HintMid: string;
      preview1HintRed: string;
      preview1HintSuffix: string;
      step2Tag: string;
      step2Title: string;
      step2Intro: string;
      step2Bullets: [
        { label: string; text: string },
        { label: string; text: string },
      ];
      preview2Caption: string;
      preview2CopyBtn: string;
      preview2PrintBtn: string;
      preview2DocHeader: string;
      preview2DocTitle: string;
      preview2DocRow: string;
    };
    guideTips: {
      cards: [
        { title: string; body: string },
        { title: string; body: string },
        { title: string; body: string },
        { title: string; body: string },
      ];
      disclaimer: string;
    };
    bottomStrip: {
      title: string;
      subtitle: string;
      splitBtn: string;
      scanBtn: string;
    };
    overviewCard: {
      eyebrow: string;
      toolsTitle: string;
      tool1Label: string;
      tool1Summary: string;
      tool2Label: string;
      tool2Summary: string;
      pillarsTitle: string;
      pillars: [
        { code: string; title: string; summary: string },
        { code: string; title: string; summary: string },
        { code: string; title: string; summary: string },
        { code: string; title: string; summary: string },
      ];
    };
  };
  scanner: {
    eyebrow: [string, string, string];
    heroTitle: string;
    heroSubtitle: string;
    pillarsHeader: [string, string, string, string];
    guideButton: string;
    uploadLabel: string;
    maxFileSize: string;
    pdfReadyPrefix: string;
    removeFileAria: string;
    dropzoneTitle: string;
    dropzoneSubtitle: string;
    errUnsupportedType: string;
    errFileTooLarge: string;
    errReadText: string;
    errReadPdf: string;
    orSeparator: string;
    textareaLabel: string;
    goodSamplesBtn: string;
    badSamplesBtn: string;
    goodSamplesBanner: string;
    badSamplesBanner: string;
    closeSamplesAria: string;
    selectedSample: string;
    useSample: string;
    textareaPlaceholder: string;
    errorTitle: string;
    analyzingBtn: string;
    analyzeBtn: string;
    pillarCards: [
      { title: string; body: string },
      { title: string; body: string },
      { title: string; body: string },
    ];
    privacyNote: string;
  };
  report: {
    topLabel: string;
    title: string;
    guideBtn: string;
    newScanBtn: string;
    statusHighRisk: string;
    statusMediumRisk: string;
    statusLowRisk: string;
    fairnessScoreLabel: string;
    pillarTitles: {
      ownership: string;
      money: string;
      control: string;
    };
    redFlagsTitle: string;
    redFlagsCountPrefix: string;
    redFlagsCountSuffix: string;
    redFlagsEmpty: string;
    clauseRefLabel: string;
    artistImpactLabel: string;
    yellowFlagsTitle: string;
    yellowFlagsUnit: string;
    counterTitle: string;
    counterSubtitle: string;
    currentTermLabel: string;
    recommendedCounterLabel: string;
    rationaleLabel: string;
    draftTitle: string;
    draftSubtitle: string;
    copiedBtn: string;
    copyBtn: string;
    subjectLabel: string;
    bodyLabel: string;
    draftEditHint: string;
    resetDraftBtn: string;
    clauseCounterOffer: {
      triggerBtn: string;
      closeBtn: string;
      toneLabel: string;
      tones: {
        compromise: string;
        protective: string;
        master_publishing: string;
      };
      aiRefineBtn: string;
      aiRefiningBtn: string;
      copyBtn: string;
      copiedBtn: string;
      hintText: string;
    };
    verdictCard: {
      triggerBtn: string;
      modalTitle: string;
      modalSubtitle: string;
      privacyNotice: string;
      ratioLabel: string;
      ratioPortrait: string;
      ratioSquare: string;
      downloadBtn: string;
      generatingBtn: string;
      closeBtn: string;
      cardEyebrow: string;
      cardScoreLabel: string;
      cardRedFlags: string;
      cardYellowFlags: string;
      cardDisclaimer: string;
      statusDescLow: string;
      statusDescMedium: string;
      statusDescHigh: string;
      cardUrl: string;
    };
    executiveBar: {
      barAria: string;
      fairnessLabel: string;
      redLabel: string;
      yellowLabel: string;
      jumpToEmailBtn: string;
    };
    sourceHighlight: {
      viewBtn: string;
      activeBtn: string;
      sectionTitle: string;
      sectionSubtitle: string;
      clearBtn: string;
      activeFlagPrefix: string;
      matchedHint: string;
      approxHint: string;
      noMatchHint: string;
      pdfOnlyNotice: string;
      noTextNotice: string;
    };
  };
  splitSheet: {
    eyebrow: [string, string, string];
    title: string;
    subtitle: string;
    guideBtn: string;
    sec1Title: string;
    songTitleLabel: string;
    songTitlePlaceholder: string;
    artistLabel: string;
    artistPlaceholder: string;
    dateLabel: string;
    isrcLabel: string;
    isrcPlaceholder: string;
    sec2Title: string;
    splitEquallyBtn: string;
    addCollabBtn: string;
    pubTotalLabel: string;
    masterTotalLabel: string;
    mustEqual100: string;
    collabPrefix: string;
    removeCollabAriaPrefix: string;
    removeBtn: string;
    nameLabel: string;
    namePlaceholder: string;
    roleLabel: string;
    contactLabel: string;
    contactPlaceholder: string;
    pubSplitLabel: string;
    masterSplitLabel: string;
    notesLabel: string;
    defaultNotes: string;
    rolePresets: string[];
    quickRolesLabel: string;
    quickRoleButtons: Array<{ presetIndex: number; label: string }>;
    smartPresetsLabel: string;
    smartPresetsHint: string;
    smartPresets: {
      producer5050: string;
      beatLease: string;
      producerPoints: string;
      threeWayCollab: string;
    };
    resetFormBtn: string;
    checkContractBtn: string;
    checkingContractBtn: string;
    contractCheck: {
      panelTitle: string;
      sourcePrefix: string;
      statusAligned: string;
      statusWarning: string;
      statusConflict: string;
      clauseLabel: string;
      splitLabel: string;
      recommendLabel: string;
      noContractTitle: string;
      noContractDesc: string;
      pastePlaceholder: string;
      runCheckNowBtn: string;
      goToScannerBtn: string;
      closePanelAria: string;
    };
    copiedSummaryBtn: string;
    copySummaryBtn: string;
    overviewBtn: string;
    generatingOverviewBtn: string;
    overviewModalTitle: string;
    overviewModalSubtitle: string;
    saveImageBtn: string;
    closeOverviewBtn: string;
    printPdfBtn: string;
    docAgreementHeader: string;
    docFallbackSongTitle: string;
    docArtistPrefix: string;
    docDatePrefix: string;
    docTableCollab: string;
    docTablePub: string;
    docTableMaster: string;
    docCollabFallbackPrefix: string;
    docTotalLabel: string;
    docNotesHeader: string;
    docSignPrefix: string;
    docSignFallbackPrefix: string;
    summaryText: {
      header: string;
      song: string;
      artist: string;
      date: string;
      isrc: string;
      colleaguesHeader: string;
      role: string;
      pub: string;
      master: string;
      totalPub: string;
      totalMaster: string;
      notesHeader: string;
      footerReply: string;
      footerBrand: string;
      fallbackSong: string;
      fallbackArtist: string;
    };
  };
  royaltySimulator: {
    sectionTitle: string;
    sectionSubtitle: string;
    toggleOpenBtn: string;
    toggleCloseBtn: string;
    currencyLabel: string;
    rateLabel: string;
    rateUnitSuffix: string;
    presetsLabel: string;
    presets: {
      majorTrap: string;
      fair5050: string;
      indie85: string;
    };
    streamsLabel: string;
    shareLabel: string;
    advanceLabel: string;
    expensesLabel: string;
    netPayoutTitle: string;
    stillRecoupingBadge: string;
    recoupedReadyBadge: string;
    zeroPayoutNote: string;
    recoupProgressLabel: string;
    grossRevenueRow: string;
    artistEarnedRow: string;
    lessRecoupRow: string;
    remainingDebtRow: string;
    breakEvenRow: string;
    streamsUnit: string;
    unreachableLabel: string;
    rateDisclaimer: string;
  };
  localVault: {
    title: string;
    subtitle: string;
    privacyNote: string;
    toggleShowBtn: string;
    toggleHideBtn: string;
    emptyState: string;
    savedCountSuffix: string;
    activeLabel: string;
    openBtn: string;
    compareSelectBtn: string;
    compareSelectedBtn: string;
    compareWithActiveBtn: string;
    deleteBtnAria: string;
    clearAllBtn: string;
    confirmClearBtn: string;
    cancelClearBtn: string;
    sourcePdf: string;
    sourceText: string;
    scoreLabel: string;
    redLabel: string;
    yellowLabel: string;
    compareCardTitle: string;
    compareCloseBtn: string;
    olderDraftLabel: string;
    newerDraftLabel: string;
    scoreChangeLabel: string;
    redChangeLabel: string;
    yellowChangeLabel: string;
    resolvedRisksLabel: string;
    persistingRisksLabel: string;
    newRisksLabel: string;
    noResolvedRisks: string;
    noNewRisks: string;
    pickTwoHint: string;
  };
  donation: {
    triggerBtn: string;
    modalEyebrow: string;
    modalTitle: string;
    closeAria: string;
    thankYouTitle: string;
    thankYouSubtitle: string;
    thankYouEmojiAria: string;
    sendAnotherBtn: string;
    closeBtn: string;
    accountPrompt: string;
    copyAccount: string;
    copiedAccount: string;
    donorNameLabel: string;
    donorNamePlaceholder: string;
    amountLabel: string;
    amountPlaceholder: string;
    slipLabel: string;
    slipReady: string;
    slipAlt: string;
    removeSlipAria: string;
    processingSlip: string;
    uploadSlipPrompt: string;
    submitBtn: string;
    submittingBtn: string;
    errNameRequired: string;
    errAmountInvalid: string;
    errSlipRequired: string;
    errProcessImage: string;
    errSubmitFailed: string;
  };
  chatbot: {
    panelAria: string;
    headerTitle: string;
    headerSubtitle: string;
    resetAria: string;
    closeAria: string;
    shortcutsLabel: string;
    shortcutScanner: string;
    shortcutSplitSheet: string;
    starterHeading: string;
    starterQuestions: string[];
    welcomeMessage: string;
    typingLabel: string;
    inputPlaceholder: string;
    sendAria: string;
    openAria: string;
    closeToggleAria: string;
    toggleOpenLabel: string;
    toggleClosedLabel: string;
    errGeneric: string;
    errTimeout: string;
    errNetwork: string;
  };
  dashboard: {
    checkingAuth: string;
    loginEyebrow: string;
    loginTitle: string;
    loginDescPrefix: string;
    loginDescSuffix: string;
    loginBtn: string;
    loginErrorFallback: string;
    deniedBadge: string;
    deniedTitle: string;
    deniedDesc1: string;
    deniedDesc2: string;
    signOutBtn: string;
    headerEyebrow: string;
    headerTitle: string;
    ranges: {
      today: string;
      '7d': string;
      '30d': string;
      all: string;
    };
    kpiVisitors: string;
    kpiPageViews: string;
    kpiScans: string;
    kpiSplitSheets: string;
    kpiEmailCopiesPrefix: string;
    kpiEmailCopiesSuffix: string;
    chartTitle: string;
    legendVisitors: string;
    legendScans: string;
    legendSplits: string;
    gaTitle: string;
    gaConnected: string;
    gaNotSet: string;
    gaDescBefore: string;
    gaDescAfter: string;
    gaLabel: string;
    gaSaveBtn: string;
    gaSavingBtn: string;
    gaSavedMsgPrefix: string;
    gaSavedMsgSuffix: string;
    gaClearedMsg: string;
    gaErrorFallback: string;
    pageViewsBreakdown: string;
    timesUnit: string;
    pageLabels: Record<string, string>;
    eventLabels: Record<string, string>;
    donationsTitle: string;
    donationsRestrictedPrefix: string;
    donationsRestrictedSuffix: string;
    donationsTotalLabel: string;
    donationsVerifiedLabel: string;
    donationsCountPrefix: string;
    donationsCountSuffix: string;
    donationsKpiTotal: string;
    donationsKpiVerified: string;
    donationsKpiVerifiedSub: string;
    donationsKpiPending: string;
    donationsKpiPendingSub: string;
    donationsEmptyTitle: string;
    donationsEmptySubtitle: string;
    colDate: string;
    colDonor: string;
    colAmount: string;
    colStatus: string;
    colActions: string;
    statusVerified: string;
    statusPending: string;
    viewSlipBtn: string;
    markPendingBtn: string;
    markVerifiedBtn: string;
    confirmDeleteBtn: string;
    cancelBtn: string;
    deleteAria: string;
    activityTitle: string;
    activityShowingPrefix: string;
    activityShowingMid: string;
    activityShowingSuffix: string;
    activityEmptyTitle: string;
    activityEmptySubtitle: string;
    colActivityTime: string;
    colActivityEvent: string;
    colActivityPage: string;
    colActivityDetail: string;
    colActivitySession: string;
    slipModalTitlePrefix: string;
    closeSlipAria: string;
    slipAltPrefix: string;
    slipNotFound: string;
    slipMarkPending: string;
    slipMarkVerified: string;
    slipCloseBtn: string;
    errUpdateStatus: string;
    errDeleteDonation: string;
    excludeSelfLabel: string;
    excludeSelfOn: string;
    excludeSelfOff: string;
    excludeSelfTitle: string;
    sessionToolsLabel: string;
    sessionSelectPlaceholder: string;
    thisBrowserTag: string;
    clearCurrentSessionBtn: string;
    deleteSelectedSessionBtn: string;
    confirmDeleteSessionPrefix: string;
    confirmDeleteSessionSuffix: string;
    deletingSessionBtn: string;
    deleteRowAria: string;
    sessionClearedMsgPrefix: string;
    sessionClearedMsgSuffix: string;
    sessionEmptyMsg: string;
    errDeleteSession: string;
  };
  preSignChecklist: {
    eyebrow: string;
    title: string;
    subtitle: string;
    progressLabel: string;
    readyLabel: string;
    resetBtn: string;
    completeBanner: string;
    items: Array<{
      id: string;
      title: string;
      detail: string;
    }>;
  };
}

export const TRANSLATIONS: Record<Locale, TranslationBundle> = {
  th: {
    meta: {
      title: 'The Deal Guardian — ผู้พิทักษ์สัญญาสำหรับศิลปินและครีเอเตอร์',
      htmlLang: 'th',
      numberLocale: 'th-TH',
    },
    nav: {
      ariaLabel: 'เมนูหลัก',
      home: 'หน้าแรก',
      scanner: 'สแกนสัญญา (Scanner)',
      splitSheet: 'สร้างใบแบ่งส่วนแบ่ง (Split Sheet)',
      guide: 'คู่มือการใช้งาน',
      analytics: 'เข้าสู่ระบบแอดมิน',
      contactUs: 'Contact Us',
    },
    footer: {
      left: 'The Deal Guardian · เครื่องมือวิเคราะห์สัญญาและใบแบ่งสิทธิ์สำหรับศิลปินอิสระและครีเอเตอร์',
      right: 'ผลวิเคราะห์ใช้เพื่อช่วยเตรียมข้อมูลเจรจาต่อรองเบื้องต้น ไม่ใช่คำปรึกษาทางกฎหมายอย่างเป็นทางการ',
      termsBtn: 'Terms of Service (ข้อกำหนดและข้อจำกัดความรับผิด)',
    },
    tosModal: {
      eyebrow: 'Legal Disclaimer & Terms of Service',
      title: 'ข้อกำหนดการใช้งานและข้อจำกัดความรับผิด',
      subtitle: 'โปรดอ่านเงื่อนไขและข้อจำกัดความรับผิดชอบด้านล่างก่อนนำข้อมูลหรือเอกสารไปใช้งานจริง',
      closeAria: 'ปิดหน้าต่างข้อกำหนดการใช้งาน',
      acknowledgeBtn: 'รับทราบและปิด',
      sections: [
        {
          heading: '1. ไม่ใช่คำปรึกษาทางกฎหมาย (No Legal Advice)',
          body: 'บริการ ข้อมูล ผลวิเคราะห์สัญญาจาก AI ร่างอีเมลต่อรอง คำตอบจากแชทบอท และแบบฟอร์มใบ Split Sheet บนเว็บไซต์ The Deal Guardian จัดทำขึ้นเพื่อให้ข้อมูลเบื้องต้นและการเตรียมตัวเท่านั้น มิใช่คำปรึกษาทางกฎหมายอย่างเป็นทางการ ไม่ใช่บริการของสำนักงานกฎหมายหรือทนายความ และไม่ก่อให้เกิดความสัมพันธ์ระหว่างทนายความกับลูกความแต่อย่างใด',
        },
        {
          heading: '2. ผู้ใช้งานเป็นผู้รับผิดชอบแต่เพียงผู้เดียว (User Responsibility)',
          body: 'การตัดสินใจเชื่อถือ นำข้อมูล ผลวิเคราะห์ หรือเอกสารจากเว็บไซต์นี้ไปปรับใช้ เจรจาต่อรอง หรือลงนามในสัญญาที่มีผลผูกพันทางกฎหมาย ถือเป็นการตัดสินใจและความเสี่ยงของผู้ใช้งานเองทั้งสิ้น หากเกิดข้อผิดพลาด ความเข้าใจคลาดเคลื่อน ข้อพิพาท หรือปัญหาทางกฎหมายใดๆ ผู้ใช้งานเป็นผู้รับผิดชอบแต่เพียงผู้เดียว ทางเว็บไซต์ไม่เกี่ยวข้องด้วย',
        },
        {
          heading: '3. การยกเว้นความรับผิดชอบทุกกรณี (No Liability)',
          body: 'The Deal Guardian ผู้ก่อตั้ง และผู้พัฒนา ให้บริการระบบนี้ “ตามสภาพที่เป็นอยู่” (As-Is) โดยไม่รับประกันความถูกต้อง ความสมบูรณ์ หรือความเหมาะสมทางกฎหมาย และขอปฏิเสธความรับผิดชอบทั้งหมดต่อความสูญเสีย ค่าเสียหาย ข้อพิพาท การฟ้องร้อง การสูญเสียรายได้ หรือความเสียหายทางกฎหมายทั้งทางตรงและทางอ้อมที่เกิดจากการใช้งานเว็บไซต์นี้ในทุกกรณี',
        },
        {
          heading: '4. คำแนะนำก่อนลงนามในสัญญาจริง',
          body: 'ข้อกฎหมายและแนวปฏิบัติในอุตสาหกรรมบันเทิงแตกต่างกันไปตามแต่ละกรณีและเขตอำนาจศาล ผู้ใช้งานควรตรวจสอบเอกสารด้วยตนเองอย่างรอบคอบ และปรึกษาทนายความหรือผู้เชี่ยวชาญด้านกฎหมายที่มีใบอนุญาตก่อนลงนามในสัญญาหรือตกลงแบ่งสิทธิ์ใดๆ',
        },
      ],
    },
    contactModal: {
      title: 'Contact Us',
      subtitle: 'ติดต่อสอบถาม เสนอแนะฟีเจอร์ หรือติดตามอัปเดตได้ที่ Instagram และ YouTube ด้านล่าง',
      closeAria: 'ปิดหน้าต่างติดต่อ',
      emailLabel: 'Instagram',
      founderBadge: '(Founder)',
      copyEmail: 'คัดลอกลิงก์',
      copiedEmail: 'คัดลอกลิงก์แล้ว',
      sendEmail: 'เปิด Instagram',
      youtubeLabel: 'YouTube',
      youtubeBadge: '(Official Channel)',
      openYoutube: 'เปิด YouTube',
    },
    apiErrors: {
      serverErrorPrefix: 'เกิดข้อผิดพลาดจากเซิร์ฟเวอร์',
      invalidResponse: 'รูปแบบข้อมูลที่ได้รับจากเซิร์ฟเวอร์ไม่สมบูรณ์ กรุณาลองสแกนใหม่อีกครั้ง',
      timeout: 'การสแกนใช้เวลานานเกินไป (เกิน 50 วินาที) กรุณาตรวจสอบไฟล์สัญญาหรืออินเทอร์เน็ตแล้วลองใหม่อีกครั้ง',
      networkError: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์วิเคราะห์สัญญาได้ กรุณาตรวจสอบการเชื่อมต่อแล้วลองอีกครั้ง',
    },
    welcome: {
      ariaLabel: 'หน้าต้อนรับ The Deal Guardian',
      headline: 'The Deal Guardian ยินดีต้อนรับ',
      subtitle: 'เพื่อผลประโยชน์ของศิลปิน',
      cta: 'เริ่มต้นใช้งาน',
    },
    home: {
      eyebrowBrand: 'The Deal Guardian',
      eyebrowAudience: 'สำหรับศิลปินอิสระ นักแต่งเพลง โปรดิวเซอร์ และครีเอเตอร์',
      heroTitle: 'เข้าใจทุกข้อสัญญา ก่อนจดปากกาเซ็น',
      heroSubtitle:
        'ผู้ช่วยตรวจสัญญาค่ายเพลง สัญญาโปรดิวเซอร์ และดีลสปอนเซอร์ด้วย AI แปลภาษากฎหมายให้เป็นภาษาคน ชี้จุดเสียเปรียบ พร้อมร่างอีเมลต่อรองและใบแบ่งส่วนแบ่งเพลง (Split Sheet) ครบจบในที่เดียว',
      ctaScanner: 'เริ่มสแกนสัญญาเลย (Analyze Contract)',
      ctaSplitSheet: 'สร้างใบแบ่งส่วนแบ่ง (Split Sheet)',
      ctaGuide: 'ดูคู่มือการใช้งานด้านล่าง',
      section1Label: '01. ความเป็นมา (Why We Built This)',
      section1Title: 'ทำผลงานมาทั้งชีวิต ไม่ควรต้องเสียสิทธิ์เพราะคำศัพท์กฎหมายหน้าเดียว',
      section1Body:
        'ศิลปินอิสระและครีเอเตอร์ส่วนใหญ่ไม่มีทนายความส่วนตัวคอยตรวจสัญญาทุกฉบับ พอได้รับ PDF ยาว 10 หน้าเป็นภาษาอังกฤษหรือภาษากฎหมาย ก็มักจะรีบเซ็นเพื่อให้งานเดินต่อ จนมารู้ตัวอีกทีตอนเพลงดังหรือคลิปไวรัลว่าสิทธิ์ทั้งหมดหลุดมือไปแล้ว',
      painPoints: [
        {
          title: 'กับดักยึดสิทธิ์ตลอดกาล (In Perpetuity & Work-for-Hire)',
          body: 'หลายสัญญาระบุให้ค่ายหรือแบรนด์ถือครองไฟล์ต้นฉบับ (Master) หรือใบหน้า/เสียงของคุณตลอดชีวิต รวมถึงสิทธิ์นำไปฝึก AI โดยไม่มีวันหมดอายุ',
        },
        {
          title: 'ค่าใช้จ่ายแอบแฝง รอบจ่ายช้า และไม่มี Kill Fee',
          body: 'เงื่อนไขรอเงิน Net-90 วัน การหักค่าบริหารจัดการ 25% ก่อนแบ่งส่วนแบ่ง หรือการยกเลิกงานกลางคันโดยไม่จ่ายค่าเสียเวลา',
        },
        {
          title: 'ทำเพลงร่วมกับเพื่อนแล้วไม่ได้ตกลงส่วนแบ่งตั้งแต่แรก',
          body: 'เมื่อเพลงเริ่มมีรายได้จากสตรีมมิง การตกลงปากเปล่ามักกลายเป็นปัญหา การมีใบ Split Sheet ยืนยันกันตั้งแต่วันทำเพลงเสร็จช่วยป้องกันปัญหาแตกหักในทีมได้ทันที',
        },
      ],
      section2Label: '02. สิ่งที่แอปนี้ช่วยคุณ (How It Helps)',
      section2Title: 'สองเครื่องมือสำคัญที่ศิลปินและครีเอเตอร์ใช้ก่อนปล่อยงานทุกครั้ง',
      tool1Tag: 'เครื่องมือที่ 1 · CONTRACT SCANNER',
      tool1Time: 'ใช้เวลาสแกน ~3–5 วินาที',
      tool1Title: 'สแกนสัญญาหาจุดอันตราย & ร่างอีเมลต่อรองให้อัตโนมัติ',
      tool1BodyPrefix: 'แค่อัปโหลด PDF หรือวางข้อความ ระบบจะให้คะแนนความแฟร์ (0–10) แยก ',
      tool1BodyHighlight: 'Red Flags',
      tool1BodySuffix:
        ' ที่ห้ามเซ็นเด็ดขาด สรุปวิธีแก้ข้อสัญญา และเขียนอีเมลภาษาสุภาพที่มืออาชีพใช้ต่อรองกันให้คุณกด Copy ส่งได้เลย',
      tool1Cta: 'เปิดหน้าสแกนสัญญา',
      toolGuideLink: 'ดูภาพตัวอย่างวิธีใช้ ↓',
      tool2Tag: 'เครื่องมือที่ 2 · SPLIT SHEET GENERATOR',
      tool2Title: 'สร้างใบแบ่งส่วนแบ่งเพลง ส่งยืนยันในแชทได้ทันที',
      tool2Body:
        'กรอกชื่อเพลง รายชื่อเพื่อนร่วมงาน และสัดส่วน Publishing / Master % ระบบเช็กผลรวม 100% ให้อัตโนมัติ พร้อมคัดลอกข้อความส่งใน LINE หรือสั่งพิมพ์เป็นเอกสาร PDF',
      tool2Cta: 'เปิดหน้า Split Sheet',
      guideSectionLabel: '03. คู่มือแนะนำการใช้งาน (USER GUIDE)',
      guideTitle: 'วิธีใช้งานทีละขั้นตอน พร้อมภาพตัวอย่างจากหน้าจอจริง',
      guideSubtitle:
        'เลือกดูหัวข้อที่ต้องการด้านล่าง มีภาพประกอบทุกจุดเพื่อลดความสับสนและเริ่มต้นได้ทันที',
      guideTabs: {
        scanner: '1. วิธีสแกนสัญญา (4 ขั้นตอน)',
        splitSheet: '2. วิธีทำใบแบ่งส่วนแบ่ง (2 ขั้นตอน)',
        tips: '3. ศัพท์ควรรู้ก่อนเซ็นสัญญา',
      },
      guideScanner: {
        step1Tag: 'STEP 01 · เตรียมเอกสารสัญญา',
        step1Title: 'อัปโหลดไฟล์ PDF หรือวางข้อความสัญญา',
        step1Intro: 'เลือกวิธีที่สะดวกที่สุดเพียง 1 อย่าง:',
        step1Point1Label: 'จุดที่ 1:',
        step1Point1Text:
          'ลากไฟล์ PDF สัญญามาวางในกรอบเส้นประ หรือกดเพื่อเลือกไฟล์จากเครื่อง (รองรับทั้งไทย อังกฤษ และจีน สูงสุด 15 MB)',
        step1Point2Label: 'จุดที่ 2:',
        step1Point2TextBefore: 'หากเป็นข้อความในแชทหรืออีเมล ให้ก๊อปปี้มาวางในช่องข้อความ หรือกดปุ่ม ',
        step1Point2Highlight: '“สัญญาที่ดี / สัญญาที่ไม่ดี”',
        step1Point2TextAfter: ' เพื่อทดลองสแกนทันที',
        preview1Caption: 'ภาพตัวอย่างหน้าจอจริง: ช่องอัปโหลดและวางสัญญา',
        preview1Badge1: '1. กดเลือกไฟล์ PDF',
        preview1DropText: 'ลากไฟล์ PDF สัญญามาวางที่นี่ หรือคลิกเพื่อเลือกไฟล์',
        preview1Badge2: '2. หรือลองกดตัวอย่าง / วางข้อความ',
        preview1Chip1: 'สัญญาที่ดี (5)',
        preview1Chip2: 'สัญญาที่ไม่ดี (5)',
        step2Tag: 'STEP 02 · เริ่มวิเคราะห์สัญญา',
        step2Title: 'กดปุ่มสีทอง “สแกนสัญญาเดี๋ยวนี้”',
        step2BodyPrefix: 'เมื่อใส่ไฟล์หรือข้อความแล้ว ปุ่มสีทองด้านล่างจะพร้อมกด รอประมาณ ',
        step2Time: '3–5 วินาที',
        step2BodySuffix: ' ระบบจะสรุปผล 4 เสาหลักให้อัตโนมัติ',
        preview2Caption: 'ภาพตัวอย่างหน้าจอจริง: ปุ่มสั่งสแกนสัญญา',
        preview2Badge: 'กดปุ่มนี้เพื่อเริ่มสแกน',
        preview2Button: 'สแกนสัญญาเดี๋ยวนี้ (Analyze Contract)',
        step3Tag: 'STEP 03 · อ่านคะแนนความแฟร์ & จุดอันตราย',
        step3Title: 'เช็กคะแนน 0–10 และการ์ดสีแดง (Red Flags)',
        step3Bullets: [
          {
            label: 'คะแนน 0.0 – 4.5 (สีแดง):',
            text: 'เสียเปรียบสูงมาก ห้ามเซ็นทันที ต้องขอแก้สัญญาตามคำแนะนำ',
          },
          {
            label: 'คะแนน 4.6 – 7.4 (สีทอง):',
            text: 'พอรับได้ แต่มีจุดที่ควรต่อรองเพิ่มเติม',
          },
          {
            label: 'คะแนน 7.5 – 10 (สีเขียว):',
            text: 'แฟร์ตามมาตรฐานอุตสาหกรรม',
          },
          {
            label: 'การ์ดสีแดงเข้ม (Red Flags):',
            text: 'ชี้ข้อสัญญาอันตรายที่อาจทำให้เสียลิขสิทธิ์ตลอดกาล หรือโดนหักเงินแฝง',
          },
        ],
        preview3Caption: 'ภาพตัวอย่างหน้าจอจริง: การ์ดคะแนนและการ์ดจุดอันตราย',
        preview3Status: 'ความเสี่ยงสูง / เสียเปรียบมาก',
        preview3Verdict: 'สัญญาเอาเปรียบสูง ไม่แนะนำให้เซ็นทันที',
        preview3ScoreLabel: 'Fairness Score',
        preview3RedTitle: 'จุดอันตรายร้ายแรง (Red Flags)',
        preview3RedCount: 'พบ 2 จุดเสี่ยง',
        preview3RedItem: '1. สูญเสียลิขสิทธิ์ Master ตลอดกาล (In Perpetuity)',
        preview3RedImpact: 'ผลกระทบ: คุณจะไม่มีวันได้สิทธิ์เพลงของตัวเองคืนแม้หมดสัญญา',
        step4Tag: 'STEP 04 · ต่อรอง & ส่งอีเมล',
        step4Title: 'ดูแนวทางต่อรอง แล้วกด “Copy Email”',
        step4Body1: 'ด้านล่างมี ',
        step4Highlight1: 'กลยุทธ์ต่อรอง',
        step4Body2: ' เทียบเงื่อนไขเดิมกับสิ่งที่ควรขอแก้ พร้อมปุ่ม ',
        step4Highlight2: 'Copy Email',
        step4Body3: ' สำหรับคัดลอกร่างอีเมลไปวางส่งให้คู่สัญญาได้ทันที',
        preview4Caption: 'ภาพตัวอย่างหน้าจอจริง: กลยุทธ์ต่อรองและกล่องอีเมล',
        preview4CounterTitle: 'กลยุทธ์ต่อรอง: ระยะเวลาถือครองสิทธิ์',
        preview4Old: 'เดิม: มอบสิทธิ์ตลอดกาล (In Perpetuity)',
        preview4New: 'ขอแก้เป็นสัญญาอนุญาต 5–7 ปี แล้วคืนสิทธิ์',
        preview4EmailTitle: 'ร่างอีเมลเจรจาต่อรอง',
        preview4CopyBtn: 'Copy Email',
        preview4EmailBody:
          'เรียน ทีมงาน [ชื่อค่าย/แบรนด์] ขอบคุณสำหรับร่างสัญญา ทางเรามีข้อเสนอขอปรับแก้เงื่อนไขเพิ่มเติม...',
      },
      guideSplit: {
        step1Tag: 'STEP 01 · ข้อมูลเพลงและผู้ร่วมงาน',
        step1Title: 'ใส่ชื่อเพลง รายชื่อเพื่อนร่วมงาน และสัดส่วน %',
        step1Bullets: [
          {
            label: '1. กรอกชื่อเพลงและศิลปิน:',
            text: 'ใส่ชื่อเพลง วันที่ตกลง และรหัส ISRC (ถ้ายังไม่มีเว้นว่างได้)',
          },
          {
            label: '2. เพิ่มผู้ร่วมงาน:',
            textBefore: 'กดปุ่ม ',
            highlight: '“เพิ่มผู้ร่วมงาน”',
            textAfter: ' ให้ครบทุกคน (นักร้อง, คนแต่งเพลง, โปรดิวเซอร์)',
          },
          {
            label: '3. แบ่ง % อัตโนมัติ:',
            textBefore: 'ถ้าหารเท่ากันทุกคน กดปุ่ม ',
            highlight: '“แบ่งเท่ากัน”',
            textAfter: ' ระบบจะคำนวณให้ครบ 100% ทันที',
          },
        ],
        preview1Caption: 'ภาพตัวอย่างหน้าจอจริง: แถบจัดการผู้ร่วมงานและเช็กยอดรวม 100%',
        preview1Header: '02. รายชื่อผู้ร่วมงานและสัดส่วน (%)',
        preview1SplitBtn: 'แบ่งเท่ากัน',
        preview1AddBtn: 'เพิ่มผู้ร่วมงาน',
        preview1PubValid: 'Publishing รวม: 100.0%',
        preview1MasterInvalid: 'Master รวม: 80.0% (ต้องรวมได้ 100%)',
        preview1HintPrefix: 'ระบบจะขึ้น ',
        preview1HintGreen: 'สีเขียว (100.0%)',
        preview1HintMid: ' เมื่อสัดส่วนถูกต้อง และเตือน ',
        preview1HintRed: 'สีแดง',
        preview1HintSuffix: ' หากบวกกันยังไม่ครบ 100%',
        step2Tag: 'STEP 02 · ส่งยืนยันหรือบันทึก PDF',
        step2Title: 'คัดลอกข้อความส่งใน LINE หรือพิมพ์เอกสารเซ็นชื่อ',
        step2Intro: 'ด้านขวาจะอัปเดตเอกสารจริงทันที เมื่อตรวจครบแล้วสามารถเลือก:',
        step2Bullets: [
          {
            label: 'ปุ่ม “คัดลอกส่งให้เพื่อนยืนยัน”:',
            text: 'ก๊อปปี้ข้อความสรุปเป็นระเบียบ เอาไปวางใน LINE หรืออีเมลให้เพื่อนพิมพ์ตอบกลับว่า “ยืนยันตามสัดส่วนนี้”',
          },
          {
            label: 'ปุ่ม “พิมพ์ / PDF”:',
            text: 'สั่งพิมพ์เป็นกระดาษหรือ Save as PDF ที่มีช่องลงชื่อให้ทุกฝ่ายเซ็นเก็บเป็นหลักฐาน',
          },
        ],
        preview2Caption: 'ภาพตัวอย่างหน้าจอจริง: เอกสารสรุปฝั่งขวาและปุ่มส่งออก',
        preview2CopyBtn: 'คัดลอกส่งให้เพื่อนยืนยัน',
        preview2PrintBtn: 'พิมพ์ / PDF',
        preview2DocHeader: 'Music Split Sheet Agreement',
        preview2DocTitle: 'Midnight in Bangkok',
        preview2DocRow: 'KittiBeat (Producer)',
      },
      guideTips: {
        cards: [
          {
            title: 'Master Rights vs. Publishing Rights',
            body: 'Master คือสิทธิ์ในไฟล์เสียงอัดเสร็จ (ใช้ขาย/สตรีมเพลง) ส่วน Publishing คือสิทธิ์ในเนื้อร้องและทำนอง (เก็บค่าลิขสิทธิ์เวลาคนเอาเพลงไปร้องสด/คัฟเวอร์/ประกอบโฆษณา)',
          },
          {
            title: 'In Perpetuity (ตลอดกาล)',
            body: 'แปลว่าอีกฝ่ายได้สิทธิ์ในผลงานหรือภาพลักษณ์ของคุณไปใช้ตลอดชีวิตโดยไม่มีวันหมดอายุ ควรต่อรองให้มีกรอบเวลาชัดเจน (เช่น 3–7 ปี หรือตามแคมเปญ)',
          },
          {
            title: 'Net-90 และ Kill Fee',
            body: 'Net-90 คือต้องรอ 90 วันหลังส่งงานถึงได้เงิน (นานเกินไป ควรขอ Net-30) ส่วน Kill Fee คือค่าชดเชยหากลูกค้ายกเลิกงานกลางคันหลังคุณเริ่มทำงานไปแล้ว',
          },
          {
            title: 'Exclusivity (การผูกขาด)',
            body: 'ข้อห้ามไม่ให้รับงานคู่แข่งหรือออกผลงานที่อื่น ควรเช็กให้ดีว่าห้ามกว้างเกินไปหรือไม่ และห้ามเป็นระยะเวลากี่เดือน',
          },
        ],
        disclaimer:
          'ข้อมูลการวิเคราะห์และใบแบ่งส่วนแบ่งในแอปพลิเคชันนี้จัดทำขึ้นเพื่อช่วยศิลปินและครีเอเตอร์เตรียมความพร้อมก่อนเจรจาต่อรอง หากเป็นสัญญาที่มีมูลค่าสูงหรือผูกมัดระยะยาว ควรให้ทนายความด้านลิขสิทธิ์ตรวจสอบฉบับจริงอีกครั้งก่อนลงนาม',
      },
      bottomStrip: {
        title: 'พร้อมตรวจสอบสัญญาของคุณแล้วหรือยัง?',
        subtitle: 'อัปโหลดไฟล์ PDF หรือทดสอบด้วยตัวอย่างสัญญาได้ทันที',
        splitBtn: 'ไปหน้า Split Sheet',
        scanBtn: 'เริ่มสแกนสัญญาเลย',
      },
      overviewCard: {
        eyebrow: 'ภาพรวมเครื่องมือ & 4 แกนตรวจสัญญา',
        toolsTitle: '2 เครื่องมือหลัก',
        tool1Label: 'สแกนสัญญา (Contract Scanner)',
        tool1Summary: 'ชี้ Red Flags, ให้คะแนน 0–10 และร่างคำแย้งกลับพร้อมก๊อปปี้',
        tool2Label: 'สร้างใบแบ่งส่วนแบ่ง (Split Sheet)',
        tool2Summary: 'แบ่ง Pub/Master ครบ 100%, เทียบข้อสัญญา และบันทึกภาพ/PDF',
        pillarsTitle: '4 แกนหลักที่ตรวจสอบ',
        pillars: [
          { code: '01', title: 'Fairness Score 0–10', summary: 'วัดความแฟร์ของดีลเทียบมาตรฐานอุตสาหกรรม' },
          { code: '02', title: 'Ownership & Rights', summary: 'จับกับดักยึด Master / Publishing ตลอดกาล' },
          { code: '03', title: 'Money & Deductions', summary: 'แฉค่าหักแฝง รอบจ่ายช้า และ Kill Fee' },
          { code: '04', title: 'Control & Lock-in', summary: 'เช็กผูกขาดข้ามหมวดและต่อสัญญาอัตโนมัติ' },
        ],
      },
    },
    scanner: {
      eyebrow: [
        'Music Business & Creator Deal Strategist',
        '4-Pillar Risk Audit',
        'Ready-to-Send Counter Offer',
      ],
      heroTitle: 'เกราะป้องกันสัญญาสำหรับศิลปินและครีเอเตอร์อิสระ',
      heroSubtitle:
        'อัปโหลดไฟล์ PDF สัญญา หรือวางข้อความข้อตกลงที่ได้รับ ระบบจะวิเคราะห์จุดเสียเปรียบกับดักลิขสิทธิ์ ค่าใช้จ่ายแอบแฝง และร่างอีเมลเจรจาต่อรองให้คุณทันทีก่อนจดปากกาเซ็น',
      pillarsHeader: [
        '01. Fairness Score (0-10)',
        '02. Ownership & Rights',
        '03. Money & Hidden Deductions',
        '04. Control & Lock-in',
      ],
      guideButton: 'คู่มือแนะนำการใช้งาน',
      uploadLabel: 'อัปโหลดไฟล์สัญญา (PDF หรือ TXT)',
      maxFileSize: 'สูงสุด 15 MB',
      pdfReadyPrefix: 'PDF พร้อมสแกน · ',
      removeFileAria: 'ลบไฟล์ที่อัปโหลด',
      dropzoneTitle: 'ลากไฟล์ PDF สัญญามาวางที่นี่ หรือคลิกเพื่อเลือกไฟล์',
      dropzoneSubtitle: 'รองรับเอกสาร PDF ทั้งภาษาไทย อังกฤษ และจีน',
      errUnsupportedType: 'รองรับเฉพาะไฟล์ PDF (.pdf) หรือไฟล์ข้อความ (.txt)',
      errFileTooLarge: 'ขนาดไฟล์เกิน 15 MB กรุณาลดขนาดไฟล์หรือวางข้อความสัญญาแทน',
      errReadText: 'ไม่สามารถอ่านไฟล์ข้อความได้',
      errReadPdf: 'ไม่สามารถอ่านไฟล์ PDF ได้',
      orSeparator: 'หรือวางข้อความสัญญาด้านล่าง',
      textareaLabel: 'ข้อความสัญญา / ข้อตกลง (Paste Contract Text)',
      goodSamplesBtn: 'ตัวอย่างสัญญาที่ดี',
      badSamplesBtn: 'ตัวอย่างสัญญาที่ไม่ดี',
      goodSamplesBanner: 'ตัวอย่างสัญญาที่ดี · เงื่อนไขเป็นธรรมและสมดุล (เลือก 1 รูปแบบเพื่อลองสแกน)',
      badSamplesBanner: 'ตัวอย่างสัญญาที่ไม่ดี · จุดเสี่ยงและกับดักที่พบบ่อย (เลือก 1 รูปแบบเพื่อลองสแกน)',
      closeSamplesAria: 'ปิดแท็บตัวอย่างสัญญา',
      selectedSample: 'เลือกแล้ว',
      useSample: 'ใช้ตัวอย่างนี้',
      textareaPlaceholder:
        'วางข้อความสัญญาค่ายเพลง สัญญา Producer, Publishing, Distribution หรือ Brand Sponsor Deal ที่นี่...',
      errorTitle: 'ไม่สามารถสแกนสัญญาได้',
      analyzingBtn: 'กำลังตรวจสอบ 4 เสาหลักของสัญญา...',
      analyzeBtn: 'สแกนสัญญาเดี๋ยวนี้ (Analyze Contract)',
      pillarCards: [
        {
          title: '01. Ownership & Rights Trap',
          body: 'ตรวจจับเงื่อนไขยึด Master / Publishing ตลอดกาล (In Perpetuity) และ Work-for-Hire ที่แฝงอยู่',
        },
        {
          title: '02. Money & Hidden Deductions',
          body: 'แฉการหักค่าใช้จ่ายแอบแฝง Recoupment 100% รอบจ่าย Net-90 และช่องโหว่ไม่มี Kill Fee',
        },
        {
          title: '03. Control & Lock-in Clauses',
          body: 'เช็กข้อห้าม Exclusivity ข้ามหมวด ต่อสัญญาอัตโนมัติ และสิทธิ์ในการตัดสินใจผลงานของคุณเอง',
        },
      ],
      privacyNote:
        'เอกสารและข้อความของคุณถูกส่งวิเคราะห์แบบเรียลไทม์ผ่านระบบเซิร์ฟเวอร์โดยไม่บันทึกเก็บไว้',
    },
    report: {
      topLabel: 'ผลการวิเคราะห์สัญญา',
      title: 'Deal Guardian Report',
      guideBtn: 'คู่มือการอ่านผล',
      newScanBtn: 'สแกนสัญญาฉบับใหม่',
      statusHighRisk: 'ความเสี่ยงสูง / เสียเปรียบมาก',
      statusMediumRisk: 'ความเสี่ยงปานกลาง / ควรต่อรองแก้ข้อสัญญา',
      statusLowRisk: 'แฟร์ระดับมาตรฐาน / เสี่ยงต่ำ',
      fairnessScoreLabel: 'คะแนนความแฟร์ (Fairness Score)',
      pillarTitles: {
        ownership: 'Ownership & Rights (ลิขสิทธิ์และความเป็นเจ้าของ)',
        money: 'Money & Deductions (เงิน ค่าหักแฝง และรอบจ่าย)',
        control: 'Control & Lock-in (อำนาจควบคุมและการผูกมัด)',
      },
      redFlagsTitle: 'จุดอันตรายร้ายแรง (Red Flags)',
      redFlagsCountPrefix: 'พบ ',
      redFlagsCountSuffix: ' จุดเสี่ยง',
      redFlagsEmpty: 'ไม่พบเงื่อนไขอันตรายร้ายแรงในสัญญาฉบับนี้',
      clauseRefLabel: 'อ้างอิง:',
      artistImpactLabel: 'ผลกระทบต่อศิลปิน:',
      yellowFlagsTitle: 'จุดควรระวังและเงื่อนไขคลุมเครือ (Yellow Flags)',
      yellowFlagsUnit: 'รายการ',
      counterTitle: 'กลยุทธ์ต่อรอง (Counter-Offer Strategy)',
      counterSubtitle: 'แนวทางปรับแก้ก่อนเซ็นสัญญา',
      currentTermLabel: 'เงื่อนไขเดิมในสัญญา',
      recommendedCounterLabel: 'ข้อเสนอที่ควรต่อรอง (Counter-Offer)',
      rationaleLabel: 'เหตุผลเชิงธุรกิจ:',
      draftTitle: 'ร่างอีเมลเจรจาต่อรอง (Negotiation Draft)',
      draftSubtitle: 'พร้อมคัดลอกส่งได้ทันที หรือแก้ไขหัวข้อและเนื้อหาในกล่องด้านล่างก่อนกดคัดลอก',
      copiedBtn: 'คัดลอกแล้ว (Copied)',
      copyBtn: 'Copy Email',
      subjectLabel: 'หัวข้ออีเมล (Subject)',
      bodyLabel: 'เนื้อหาอีเมล (Body)',
      draftEditHint: 'สามารถพิมพ์แก้ไขชื่อเพลง วันเวลา หรือตัวเลขได้โดยตรงก่อนกด Copy Email',
      resetDraftBtn: 'คืนค่าต้นฉบับ',
      clauseCounterOffer: {
        triggerBtn: 'Counter-Offer / จุดแย้งกลับ',
        closeBtn: 'ซ่อนข้อความโต้แย้ง',
        toneLabel: 'เลือกโทนการเจรจา:',
        tones: {
          compromise: 'ประนีประนอม',
          protective: 'ปกป้องสิทธิ์เต็มที่',
          master_publishing: 'ขอแก้สัดส่วน Master & Publishing',
        },
        aiRefineBtn: 'เกลาข้อความด้วย AI',
        aiRefiningBtn: 'กำลังเกลาข้อความ...',
        copyBtn: 'คัดลอกข้อความโต้แย้ง',
        copiedBtn: 'คัดลอกแล้ว',
        hintText: 'แก้ไขตัวเลขหรือชื่อคู่สัญญาในกล่องข้อความด้านล่างได้ทันทีก่อนกดคัดลอก',
      },
      verdictCard: {
        triggerBtn: 'ดาวน์โหลดการ์ดสรุป',
        modalTitle: 'Deal Verdict Card',
        modalSubtitle: 'การ์ดสรุปคะแนนความแฟร์สำหรับแชร์บนโซเชียลมีเดีย (ไม่มีข้อมูลสัญญาส่วนตัว)',
        privacyNotice:
          'Privacy First: รูปภาพนี้แสดงเฉพาะคะแนน Fairness Score, สถานะ และจำนวนจุดเสี่ยงเท่านั้น ไม่มีข้อความสัญญา ชื่อคู่สัญญา หรือไฟล์แนบใดๆ',
        ratioLabel: 'สัดส่วนภาพ',
        ratioPortrait: '1080 × 1350 (แนวตั้ง / IG)',
        ratioSquare: '1080 × 1080 (สี่เหลี่ยม 1:1)',
        downloadBtn: 'ดาวน์โหลด PNG',
        generatingBtn: 'กำลังสร้างการ์ด...',
        closeBtn: 'ปิดหน้าต่าง',
        cardEyebrow: 'Deal Verdict Summary',
        cardScoreLabel: 'Fairness Score',
        cardRedFlags: 'Red Flags',
        cardYellowFlags: 'Yellow Flags',
        cardDisclaimer:
          'หมายเหตุ: เป็นการประเมินความเสี่ยงเบื้องต้นเพื่อช่วยเตรียมเจรจา ไม่ใช่คำปรึกษาทางกฎหมาย',
        statusDescLow: 'เงื่อนไขโดยรวมสมดุลใกล้เคียงมาตรฐานอุตสาหกรรม ตรวจรายละเอียดปลีกย่อยก่อนลงนาม',
        statusDescMedium: 'พบเงื่อนไขที่ควรเจรจาปรับแก้บางจุด แนะนำให้ส่ง Counter-Offer ก่อนเซ็นสัญญา',
        statusDescHigh: 'พบเงื่อนไขเสียเปรียบชัดเจน ไม่แนะนำให้ลงนามก่อนปรับแก้ข้อสัญญาหลัก',
        cardUrl: 'https://the-deal-guardian.ai.studio/',
      },
      executiveBar: {
        barAria: 'สรุปคะแนนสัญญาแบบย่อ',
        fairnessLabel: 'Fairness',
        redLabel: 'Red Flags',
        yellowLabel: 'Yellow Flags',
        jumpToEmailBtn: 'ไปที่อีเมลเจรจา',
      },
      sourceHighlight: {
        viewBtn: 'ดูข้อความต้นฉบับ',
        activeBtn: 'กำลังไฮไลต์ต้นฉบับ',
        sectionTitle: 'ข้อความสัญญาต้นฉบับ (Source Contract)',
        sectionSubtitle: 'แสดงข้อความสัญญาที่คุณนำเข้าพร้อมไฮไลต์จุดที่อ้างอิง',
        clearBtn: 'ล้างไฮไลต์',
        activeFlagPrefix: 'กำลังชี้ตำแหน่ง:',
        matchedHint: 'พบช่วงข้อความที่ตรงกับข้อสัญญาอ้างอิงและไฮไลต์แล้ว',
        approxHint: 'ไฮไลต์วรรคที่มีเนื้อหาใกล้เคียงกับข้อสัญญาอ้างอิงมากที่สุด',
        noMatchHint: 'ไม่พบคำตรงตัวในข้อความต้นฉบับ กรุณาตรวจสอบหัวข้อสัญญาด้วยตนเอง',
        pdfOnlyNotice:
          'รายงานนี้วิเคราะห์จากไฟล์ PDF ที่อัปโหลด จึงไม่มีข้อความดิบสำหรับเลื่อนไฮไลต์อัตโนมัติ (รองรับการไฮไลต์เมื่อวางข้อความสัญญาหรืออัปโหลดไฟล์ .TXT)',
        noTextNotice: 'ไม่พบข้อความสัญญาต้นฉบับสำหรับแสดงผล',
      },
    },
    splitSheet: {
      eyebrow: [
        'Split Sheet Generator',
        'Publishing & Master Ownership',
        'Instant Collaborator Confirmation',
      ],
      title: 'สร้างใบแบ่งส่วนแบ่งเพลง (Split Sheet Generator)',
      subtitle:
        'ระบุชื่อเพลง รายชื่อผู้ร่วมงาน และเปอร์เซ็นต์ส่วนแบ่งทั้งฝั่ง Publishing และ Master เพื่อสร้างเอกสารสรุปส่งให้เพื่อนร่วมงานยืนยันก่อนปล่อยเพลง',
      guideBtn: 'คู่มือแนะนำการใช้งาน',
      sec1Title: '01. ข้อมูลผลงานเพลง',
      songTitleLabel: 'ชื่อเพลง (Track Title)',
      songTitlePlaceholder: 'เช่น Midnight in Bangkok',
      artistLabel: 'ศิลปินหลัก / โปรเจกต์',
      artistPlaceholder: 'ชื่อศิลปิน หรือชื่อวง',
      dateLabel: 'วันที่จัดทำข้อตกลง',
      isrcLabel: 'รหัส ISRC (ถ้ามี)',
      isrcPlaceholder: 'เช่น TH-A01-26-00001',
      sec2Title: '02. รายชื่อผู้ร่วมงานและสัดส่วน (%)',
      splitEquallyBtn: 'แบ่งเท่ากัน',
      addCollabBtn: 'เพิ่มผู้ร่วมงาน',
      pubTotalLabel: 'Publishing รวม:',
      masterTotalLabel: 'Master รวม:',
      mustEqual100: '(ต้องรวมได้ 100%)',
      collabPrefix: 'ผู้ร่วมงาน #',
      removeCollabAriaPrefix: 'ลบผู้ร่วมงานคนที่ ',
      removeBtn: 'ลบ',
      nameLabel: 'ชื่อ-นามสกุล / ชื่อในวงการ',
      namePlaceholder: 'เช่น กิตติพงษ์ (KittiBeat)',
      roleLabel: 'บทบาท (Role)',
      contactLabel: 'อีเมล / ช่องทางติดต่อ หรือรหัส IPI / PRO (ถ้ามี)',
      contactPlaceholder: 'เช่น kitti@studio.com หรือ LINE ID',
      pubSplitLabel: 'Publishing Split % (คำร้อง/ทำนอง)',
      masterSplitLabel: 'Master Split % (สิทธิ์เสียงบันทึก)',
      notesLabel: 'หมายเหตุเพิ่มเติมในเอกสาร',
      defaultNotes:
        'ทุกฝ่ายตกลงแบ่งสิทธิ์ตามสัดส่วนที่ระบุไว้ในเอกสารนี้ และสามารถใช้ยืนยันต่อองค์กรจัดเก็บค่าลิขสิทธิ์หรือผู้จัดจำหน่าย (Distributor) ได้',
      rolePresets: [
        'Vocalist (นักร้อง)',
        'Producer/Beatmaker (โปรดิวเซอร์)',
        'Mix/Master (มิกซ์/มาสเตอร์)',
        'Lyricist (ผู้แต่งคำร้อง)',
        'Composer / Melody (ผู้แต่งทำนอง)',
        'Featured Artist (ศิลปินรับเชิญ)',
      ],
      quickRolesLabel: 'เพิ่มบทบาทด่วน (Presets):',
      quickRoleButtons: [
        { presetIndex: 0, label: '+ Vocalist' },
        { presetIndex: 1, label: '+ Producer/Beatmaker' },
        { presetIndex: 2, label: '+ Mix/Master' },
        { presetIndex: 3, label: '+ Lyricist' },
      ],
      smartPresetsLabel: 'สูตรลัดสัดส่วนวงการเพลง (Smart Presets):',
      smartPresetsHint: 'กดเพื่อปรับสัดส่วน Publishing และ Master ให้รวมครบ 100% ทันที',
      smartPresets: {
        producer5050: 'Producer 50 / Artist 50',
        beatLease: 'Beat Lease (Producer 50 Pub / 0 Master)',
        producerPoints: 'Producer Points (50 Pub / 20 Master)',
        threeWayCollab: 'ร่วมงาน 3 คน (40 / 40 / 20)',
      },
      resetFormBtn: 'รีเซ็ตฟอร์ม',
      checkContractBtn: 'เช็กกับข้อสัญญา',
      checkingContractBtn: 'กำลังเทียบกับข้อสัญญา...',
      contractCheck: {
        panelTitle: 'ผลเปรียบเทียบ Split Sheet กับข้อสัญญา',
        sourcePrefix: 'อ้างอิงจาก:',
        statusAligned: 'สอดคล้องกับสัญญา',
        statusWarning: 'ควรตรวจสอบเพิ่มเติม',
        statusConflict: 'พบจุดขัดแย้งกับสัญญา',
        clauseLabel: 'เงื่อนไขในสัญญา:',
        splitLabel: 'ข้อมูลใน Split Sheet:',
        recommendLabel: 'คำแนะนำ:',
        noContractTitle: 'ยังไม่มีข้อมูลสัญญาสำหรับเปรียบเทียบ',
        noContractDesc:
          'วางข้อความสัญญาหรือเงื่อนไขการแบ่งสิทธิ์ด้านล่างเพื่อเช็กทันที หรือไปสแกนสัญญาที่หน้า Contract Scanner ก่อนได้',
        pastePlaceholder: 'วางข้อความข้อสัญญาส่วน Master / Publishing / Royalty ที่นี่...',
        runCheckNowBtn: 'เริ่มเช็กกับข้อความนี้',
        goToScannerBtn: 'ไปหน้า Contract Scanner',
        closePanelAria: 'ปิดผลเช็กข้อสัญญา',
      },
      copiedSummaryBtn: 'คัดลอกสรุปแล้ว',
      copySummaryBtn: 'คัดลอกสรุปข้อความ',
      overviewBtn: 'ดูภาพรวม',
      generatingOverviewBtn: 'กำลังสร้างภาพ...',
      overviewModalTitle: 'ภาพรวมใบแบ่งลิขสิทธิ์ (ไฟล์รูปภาพ PNG)',
      overviewModalSubtitle: 'ตรวจสอบความเรียบร้อยของเอกสารและบันทึกรูปภาพเก็บไว้หรือส่งให้ทีมงานได้ทันที',
      saveImageBtn: 'บันทึกรูปภาพ (PNG)',
      closeOverviewBtn: 'ปิดหน้าต่าง',
      printPdfBtn: 'พิมพ์ / PDF',
      docAgreementHeader: 'Music Split Sheet Agreement',
      docFallbackSongTitle: 'ชื่อเพลง (Track Title)',
      docArtistPrefix: 'ศิลปิน:',
      docDatePrefix: 'วันที่:',
      docTableCollab: 'ผู้ร่วมงาน / บทบาท',
      docTablePub: 'Pub %',
      docTableMaster: 'Master %',
      docCollabFallbackPrefix: 'ผู้ร่วมงานคนที่ ',
      docTotalLabel: 'รวมทั้งหมด',
      docNotesHeader: 'ข้อตกลงเพิ่มเติม',
      docSignPrefix: 'ลงชื่อ:',
      docSignFallbackPrefix: 'ผู้ร่วมงาน #',
      summaryText: {
        header: 'ใบแบ่งส่วนแบ่งลิขสิทธิ์เพลง (MUSIC SPLIT SHEET)',
        song: 'ชื่อเพลง (Track Title):',
        artist: 'ศิลปิน / โปรเจกต์ (Artist):',
        date: 'วันที่ตกลง (Date):',
        isrc: 'รหัส ISRC:',
        colleaguesHeader: 'รายชื่อผู้ร่วมงานและสัดส่วนส่วนแบ่ง:',
        role: 'บทบาท:',
        pub: 'Publishing (เนื้อร้อง/ทำนอง):',
        master: 'Master (สิทธิ์เสียงบันทึก):',
        totalPub: 'รวม Publishing:',
        totalMaster: 'รวม Master:',
        notesHeader: 'หมายเหตุข้อตกลง:',
        footerReply:
          'กรุณาตอบกลับข้อความนี้ว่า "ยืนยันตามสัดส่วนนี้" เพื่อใช้เป็นหลักฐานเบื้องต้นร่วมกัน',
        footerBrand: 'สร้างเอกสารโดย The Deal Guardian',
        fallbackSong: '[ยังไม่ได้ระบุชื่อเพลง]',
        fallbackArtist: '[ไม่ระบุศิลปินหลัก]',
      },
    },
    royaltySimulator: {
      sectionTitle: 'Royalty & Advance Simulator',
      sectionSubtitle:
        'จำลองยอดสตรีม เปอร์เซ็นต์ส่วนแบ่ง เงิน Advance และค่าใช้จ่ายที่หักคืน (Recoupment) เพื่อดูเงินสุทธิที่จะถึงมือจริง',
      toggleOpenBtn: 'เปิดเครื่องคิดเลขจำลองรายได้',
      toggleCloseBtn: 'ซ่อนเครื่องคิดเลข',
      currencyLabel: 'สกุลเงินแสดงผล',
      rateLabel: 'เรตเฉลี่ยต่อสตรีม (DSP)',
      rateUnitSuffix: '/ สตรีม',
      presetsLabel: 'ตัวอย่างเทียบเคียง:',
      presets: {
        majorTrap: 'สัญญาค่าย 18% (ติดหัก MV & Advance)',
        fair5050: 'ดีลพาร์ตเนอร์ 50/50',
        indie85: 'ศิลปินอิสระ 85%',
      },
      streamsLabel: 'ยอดสตรีมสมมติ (Streams)',
      shareLabel: 'ส่วนแบ่งของศิลปิน (%)',
      advanceLabel: 'เงิน Advance (หักคืนจากค่าลิขสิทธิ์)',
      expensesLabel: 'ค่าโปรโมต / MV / Recoupable Expenses',
      netPayoutTitle: 'ยอดเงิน Royalty สุทธิที่ถึงมือจริง (หลังหัก Recoupment)',
      stillRecoupingBadge: 'ยังติดหัก Advance / Recoupment — รับเงินสุทธิ 0',
      recoupedReadyBadge: 'คืนทุน Recoupment แล้ว — เริ่มรับเงินเข้ากระเป๋า',
      zeroPayoutNote:
        'ส่วนแบ่งที่ทำได้ยังไม่พอชดเชยเงิน Advance และค่าใช้จ่ายที่ตกลงหักคืน ยอดโอน Royalty รอบนี้จึงยังเป็น 0',
      recoupProgressLabel: 'ความคืบหน้าการหักคืน Recoupment',
      grossRevenueRow: 'รายได้สตรีมมิ่งรวมทั้งหมด (Gross 100%)',
      artistEarnedRow: 'ยอดตามสัดส่วนของศิลปินก่อนหักหนี้',
      lessRecoupRow: 'หัก Advance + ค่าใช้จ่าย Recoupment',
      remainingDebtRow: 'ยอดคงค้างที่ยังต้องหักต่อ (Unrecouped Balance)',
      breakEvenRow: 'ยอดสตรีมขั้นต่ำเพื่อเริ่มคืนทุน (Break-Even)',
      streamsUnit: 'สตรีม',
      unreachableLabel: 'ไม่สามารถคืนทุนได้ที่ส่วนแบ่ง 0%',
      rateDisclaimer:
        'หมายเหตุ: เป็นการจำลองเบื้องต้นบนเบราว์เซอร์ (อัตราอ้างอิง 1 USD ≈ 34 THB) ตัวเลขจริงขึ้นอยู่กับประเทศผู้ฟัง แพลตฟอร์ม และแพ็กเกจสมาชิก',
    },
    localVault: {
      title: 'Local Vault · ประวัติสแกนล่าสุด',
      subtitle: 'บันทึกผลการวิเคราะห์สูงสุด 5 รายการล่าสุดไว้ในเครื่องของคุณเพื่อเปิดดูหรือเทียบเวอร์ชันสัญญา',
      privacyNote: 'เก็บเฉพาะใน localStorage ของเบราว์เซอร์นี้เท่านั้น ไม่ส่งข้อมูลไปยังเซิร์ฟเวอร์',
      toggleShowBtn: 'เปิดดูประวัติ & เทียบร่างสัญญา',
      toggleHideBtn: 'ซ่อน Local Vault',
      emptyState: 'ยังไม่มีประวัติการสแกนในเครื่องนี้ ผลการสแกนครั้งถัดไปจะถูกบันทึกไว้ที่นี่โดยอัตโนมัติ',
      savedCountSuffix: 'รายการล่าสุด',
      activeLabel: 'กำลังเปิดดูอยู่',
      openBtn: 'เปิดดูรายงาน',
      compareSelectBtn: 'เลือกเทียบ',
      compareSelectedBtn: 'เลือกเทียบแล้ว',
      compareWithActiveBtn: 'เทียบกับฉบับที่เปิดอยู่',
      deleteBtnAria: 'ลบรายการนี้ออกจากประวัติ',
      clearAllBtn: 'ล้างประวัติทั้งหมด',
      confirmClearBtn: 'ยืนยันล้างทั้งหมด',
      cancelClearBtn: 'ยกเลิก',
      sourcePdf: 'ไฟล์ PDF',
      sourceText: 'ข้อความสัญญา',
      scoreLabel: 'Fairness',
      redLabel: 'Red Flags',
      yellowLabel: 'Yellow Flags',
      compareCardTitle: 'เปรียบเทียบความเปลี่ยนแปลงระหว่างร่างสัญญา',
      compareCloseBtn: 'ปิดการเทียบ',
      olderDraftLabel: 'ร่างก่อนหน้า (Baseline)',
      newerDraftLabel: 'ร่างล่าสุด / ฉบับเปรียบเทียบ',
      scoreChangeLabel: 'การเปลี่ยนคะแนน Fairness',
      redChangeLabel: 'จุดเสี่ยง Red Flags',
      yellowChangeLabel: 'จุดระวัง Yellow Flags',
      resolvedRisksLabel: 'จุดเสี่ยงที่ถูกแก้ไข / หายไปจากร่างล่าสุด',
      persistingRisksLabel: 'จุดเสี่ยงที่ยังคงค้างอยู่',
      newRisksLabel: 'จุดเสี่ยงที่เพิ่มเข้ามาใหม่',
      noResolvedRisks: 'ยังไม่พบจุดเสี่ยงเดิมที่ลดลงระหว่าง 2 ร่างนี้',
      noNewRisks: 'ไม่มี Red Flag ใหม่เพิ่มขึ้น',
      pickTwoHint: 'เลือก 2 รายการเพื่อดูผลเทียบ Fairness Score และความเปลี่ยนแปลงของ Red Flags',
    },
    donation: {
      triggerBtn: 'Support / Donation',
      modalEyebrow: 'Support The Deal Guardian',
      modalTitle: 'ร่วมสนับสนุนการพัฒนาแอป',
      closeAria: 'ปิดหน้าต่างโดเนท',
      thankYouTitle: 'ขอบคุณสำหรับการโดเนท ยินดีที่ได้ให้บริการครับ/ค่ะ',
      thankYouSubtitle:
        'ระบบได้รับสลิปและข้อมูลของคุณเรียบร้อยแล้ว ทุกการสนับสนุนช่วยให้เราพัฒนาเครื่องมือเพื่อศิลปินและครีเอเตอร์อิสระต่อไปครับ',
      thankYouEmojiAria: 'พนมมือขอบคุณ',
      sendAnotherBtn: 'ส่งสลิปเพิ่ม',
      closeBtn: 'ปิดหน้าต่าง',
      accountPrompt: 'สนับสนุนได้ที่บัญชี SCB',
      copyAccount: 'คัดลอกเลขบัญชี',
      copiedAccount: 'คัดลอกเลขบัญชีแล้ว',
      donorNameLabel: 'ชื่อผู้โดเนท',
      donorNamePlaceholder: 'กรอกชื่อของคุณ หรือชื่อศิลปิน/วง...',
      amountLabel: 'จำนวนเงินที่โอน (บาท)',
      amountPlaceholder: 'เช่น 99, 199, 500',
      slipLabel: 'อัปโหลด Transaction / สลิปโอนเงิน',
      slipReady: 'อัปโหลดสลิปพร้อมส่งแล้ว',
      slipAlt: 'ตัวอย่างสลิปการโอนเงิน',
      removeSlipAria: 'ลบรูปสลิป',
      processingSlip: 'กำลังเตรียมรูปภาพสลิป...',
      uploadSlipPrompt: 'คลิกเพื่ออัปโหลดรูป Transaction (.jpg, .png)',
      submitBtn: 'อัปโหลด Transaction และแจ้งโดเนท',
      submittingBtn: 'กำลังอัปโหลดข้อมูล...',
      errNameRequired: 'กรุณาใส่ชื่อผู้โดเนท',
      errAmountInvalid: 'กรุณาระบุจำนวนเงินที่โอน (บาท)',
      errSlipRequired: 'กรุณาอัปโหลดรูปสลิป / Transaction การโอนเงิน',
      errProcessImage: 'ไม่สามารถประมวลผลรูปภาพสลิปได้',
      errSubmitFailed: 'ไม่สามารถบันทึกข้อมูลการโดเนทได้ กรุณาลองใหม่อีกครั้ง',
    },
    chatbot: {
      panelAria: 'ผู้ช่วยแนะนำการใช้งาน',
      headerTitle: 'ผู้ช่วยแนะนำการใช้งาน',
      headerSubtitle: 'ถามวิธีใช้แอปหรือคำศัพท์สัญญาได้ทันที',
      resetAria: 'เริ่มบทสนทนาใหม่',
      closeAria: 'ปิดหน้าต่างแชท',
      shortcutsLabel: 'ทางลัด:',
      shortcutScanner: 'สแกนสัญญา',
      shortcutSplitSheet: 'ทำ Split Sheet',
      starterHeading: 'คำถามยอดนิยม (กดเพื่อถามทันที):',
      starterQuestions: [
        'วิธีสแกนสัญญา PDF ทำยังไง?',
        'Split Sheet คืออะไร และแบ่ง % ยังไง?',
        'Fairness Score กับ Red Flags ดูยังไง?',
        'In Perpetuity และ Net-90 แปลว่าอะไร?',
      ],
      welcomeMessage:
        'สวัสดีครับ ผมเป็นผู้ช่วยแนะนำการใช้งาน The Deal Guardian\nสอบถามวิธีใช้งานหน้าสแกนสัญญา วิธีทำใบ Split Sheet หรือความหมายของคำศัพท์ในสัญญาได้เลยครับ',
      typingLabel: 'กำลังพิมพ์คำตอบ...',
      inputPlaceholder: 'พิมพ์คำถามเกี่ยวกับการใช้งานแอป...',
      sendAria: 'ส่งคำถาม',
      openAria: 'เปิดแชทถามวิธีใช้งาน',
      closeToggleAria: 'ปิดแชทถามวิธีใช้งาน',
      toggleOpenLabel: 'ปิดผู้ช่วย',
      toggleClosedLabel: 'ถามวิธีใช้งาน',
      errGeneric: 'ไม่สามารถรับคำตอบได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง',
      errTimeout: 'การเชื่อมต่อใช้เวลานานเกินไป กรุณาลองส่งคำถามใหม่อีกครั้ง',
      errNetwork: 'ไม่สามารถเชื่อมต่อผู้ช่วยได้ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองใหม่',
    },
    dashboard: {
      checkingAuth: 'กำลังตรวจสอบสิทธิ์ผู้ดูแลระบบ...',
      loginEyebrow: 'Founder Analytics Access',
      loginTitle: 'เข้าสู่ระบบเพื่อดูสถิติการใช้งาน',
      loginDescPrefix: 'หน้า Analytics Dashboard สงวนสิทธิ์เฉพาะบัญชีผู้ก่อตั้ง',
      loginDescSuffix: ' เพื่อดูยอดผู้เข้าชม ยอดสแกนสัญญา และจัดการ Google Analytics 4',
      loginBtn: 'เข้าสู่ระบบ',
      loginErrorFallback: 'ไม่สามารถเข้าสู่ระบบด้วย Google ได้',
      deniedBadge: 'ไม่มีสิทธิ์เข้าถึงหน้าผู้ดูแลระบบ',
      deniedTitle: 'บัญชีนี้ไม่ได้รับอนุญาตให้ดูสถิติ',
      deniedDesc1: 'คุณกำลังเข้าสู่ระบบด้วยอีเมล',
      deniedDesc2: 'กรุณาเปลี่ยนไปใช้บัญชีผู้ก่อตั้งเพื่อดูหน้า Analytics Dashboard',
      signOutBtn: 'ออกจากระบบ',
      headerEyebrow: 'The Deal Guardian Analytics',
      headerTitle: 'Dashboard สถิติการใช้งานและ Google Analytics',
      ranges: {
        today: 'วันนี้',
        '7d': '7 วัน',
        '30d': '30 วัน',
        all: 'ทั้งหมด',
      },
      kpiVisitors: 'ผู้เข้าชมไม่ซ้ำ (Unique Visitors)',
      kpiPageViews: 'ยอดเปิดหน้า (Page Views)',
      kpiScans: 'ยอดสแกนสัญญา (Contract Scans)',
      kpiSplitSheets: 'ยอดใช้ Split Sheet',
      kpiEmailCopiesPrefix: 'คัดลอกอีเมลเจรจา: ',
      kpiEmailCopiesSuffix: ' ครั้ง',
      chartTitle: 'กิจกรรมย้อนหลัง 7 วันล่าสุด',
      legendVisitors: 'ผู้เข้าชม',
      legendScans: 'สแกนสัญญา',
      legendSplits: 'Split Sheet',
      gaTitle: 'เชื่อมต่อ Google Analytics 4 (GA4)',
      gaConnected: 'เชื่อมต่อแล้ว',
      gaNotSet: 'ยังไม่ตั้งค่า ID',
      gaDescBefore: 'นำรหัส ',
      gaDescAfter:
        ' จาก Google Analytics 4 มาวางเพื่อส่ง Event (page_view, contract_scan, split_sheet) เข้าบัญชี GA4 ของคุณโดยตรง',
      gaLabel: 'GA4 Measurement ID',
      gaSaveBtn: 'บันทึก GA4 Measurement ID',
      gaSavingBtn: 'กำลังบันทึก...',
      gaSavedMsgPrefix: 'เชื่อมต่อ Google Analytics (',
      gaSavedMsgSuffix: ') และบันทึกถาวรเรียบร้อยแล้ว',
      gaClearedMsg: 'ล้างค่า Google Analytics Measurement ID แล้ว',
      gaErrorFallback: 'ไม่สามารถบันทึกการตั้งค่า Google Analytics ได้',
      pageViewsBreakdown: 'ยอดเปิดดูแยกตามหน้า',
      timesUnit: 'ครั้ง',
      pageLabels: {
        home: 'หน้าแรก',
        scanner: 'สแกนสัญญา',
        'split-sheet': 'Split Sheet',
        dashboard: 'Analytics',
      },
      eventLabels: {
        page_view: 'เปิดหน้าเว็บ',
        contract_scan: 'สแกนสัญญา',
        split_sheet_copy: 'คัดลอก Split Sheet',
        split_sheet_print: 'พิมพ์/PDF Split Sheet',
        email_copy: 'คัดลอกอีเมลเจรจา',
      },
      donationsTitle: 'ยอดสนับสนุนและผู้โดเนท (SCB 4058454859)',
      donationsRestrictedPrefix: 'ข้อมูลส่วนนี้สงวนสิทธิ์แสดงเฉพาะบัญชีผู้ก่อตั้ง (',
      donationsRestrictedSuffix: ') เท่านั้น',
      donationsTotalLabel: 'รวมทั้งหมด:',
      donationsVerifiedLabel: 'ยืนยันแล้ว:',
      donationsCountPrefix: 'จำนวน ',
      donationsCountSuffix: ' รายการ',
      donationsKpiTotal: 'ยอดโดเนทรวมในช่วงเวลาที่เลือก',
      donationsKpiVerified: 'ยอดที่ตรวจสอบและยืนยันแล้ว',
      donationsKpiVerifiedSub: 'รายการที่ยืนยันแล้ว',
      donationsKpiPending: 'รอตรวจสลิปเทียบยอดธนาคาร',
      donationsKpiPendingSub: 'รายการรอตรวจสอบ',
      donationsEmptyTitle: 'ยังไม่มีรายการอัปโหลดสลิปโดเนทในช่วงเวลาที่เลือก',
      donationsEmptySubtitle:
        'เมื่อมีผู้ใช้งานกดปุ่ม Support / Donation และอัปโหลด Transaction ข้อมูลชื่อผู้โอน ยอดเงิน และสลิปจะแสดงที่นี่ทันที',
      colDate: 'วันเวลา',
      colDonor: 'ชื่อผู้โดเนท',
      colAmount: 'จำนวนเงิน',
      colStatus: 'สถานะ',
      colActions: 'สลิป / จัดการ',
      statusVerified: 'ยืนยันยอดแล้ว',
      statusPending: 'รอตรวจสลิป',
      viewSlipBtn: 'ดูสลิป',
      markPendingBtn: 'เปลี่ยนเป็นรอตรวจ',
      markVerifiedBtn: 'ยืนยันยอด',
      confirmDeleteBtn: 'ยืนยันลบ',
      cancelBtn: 'ยกเลิก',
      deleteAria: 'ลบรายการโดเนท',
      activityTitle: 'บันทึกการใช้งานล่าสุด (Live Activity Log)',
      activityShowingPrefix: 'แสดง ',
      activityShowingMid: ' จาก ',
      activityShowingSuffix: ' รายการ',
      activityEmptyTitle: 'ยังไม่มีข้อมูลกิจกรรมในช่วงเวลาที่เลือก',
      activityEmptySubtitle:
        'เมื่อมีผู้ใช้เปิดหน้าเว็บ สแกนสัญญา หรือสร้าง Split Sheet ข้อมูลจะบันทึกถาวรและแสดงที่นี่แบบ Real-time',
      colActivityTime: 'เวลา',
      colActivityEvent: 'กิจกรรม',
      colActivityPage: 'หน้า',
      colActivityDetail: 'รายละเอียด',
      colActivitySession: 'Session ID',
      slipModalTitlePrefix: 'สลิปการโอนเงิน · ',
      closeSlipAria: 'ปิดหน้าต่างดูสลิป',
      slipAltPrefix: 'สลิปโดเนทจาก ',
      slipNotFound: 'ไม่พบรูปภาพสลิปที่ถูกต้อง',
      slipMarkPending: 'เปลี่ยนเป็นรอตรวจสอบ',
      slipMarkVerified: 'ยืนยันยอดเงินเข้าบัญชีแล้ว',
      slipCloseBtn: 'ปิด',
      errUpdateStatus: 'ไม่สามารถอัปเดตสถานะสลิปได้',
      errDeleteDonation: 'ไม่สามารถลบรายการโดเนทได้',
      excludeSelfLabel: 'ไม่นับสถิติจากเบราว์เซอร์นี้:',
      excludeSelfOn: 'เปิด',
      excludeSelfOff: 'ปิด',
      excludeSelfTitle:
        'เมื่อเปิดไว้ การใช้งานจากเบราว์เซอร์นี้จะไม่ถูกบันทึกเป็นสถิติ แม้จะออกจากระบบหน้า Admin แล้วก็ตาม',
      sessionToolsLabel: 'ล้างข้อมูลทดสอบตาม Session:',
      sessionSelectPlaceholder: 'เลือก Session ID จากตาราง...',
      thisBrowserTag: 'เครื่องนี้',
      clearCurrentSessionBtn: 'ล้าง Session ปัจจุบัน',
      deleteSelectedSessionBtn: 'ลบทั้ง Session',
      confirmDeleteSessionPrefix: 'ยืนยันลบ ',
      confirmDeleteSessionSuffix: ' รายการ',
      deletingSessionBtn: 'กำลังลบ...',
      deleteRowAria: 'ลบรายการกิจกรรมนี้',
      sessionClearedMsgPrefix: 'ล้างข้อมูล Session สำเร็จ (ลบออก ',
      sessionClearedMsgSuffix: ' รายการ)',
      sessionEmptyMsg: 'ไม่พบรายการกิจกรรมของ Session ที่เลือกในฐานข้อมูล',
      errDeleteSession: 'ไม่สามารถลบรายการกิจกรรมของ Session นี้ได้',
    },
    preSignChecklist: {
      eyebrow: 'Pre-Sign Ready Check',
      title: 'เช็กลิสต์ก่อนตัดสินใจเซ็นสัญญา',
      subtitle: 'ตรวจสอบ 4 จุดสำคัญให้ครบถ้วนก่อนจรดปากกาเซ็นข้อตกลงหรือส่งมอบสิทธิ์',
      progressLabel: 'ความคืบหน้าการตรวจสอบ',
      readyLabel: 'ตรวจสอบครบทุกหัวข้อแล้ว',
      resetBtn: 'รีเซ็ต',
      completeBanner: 'ตรวจสอบครบ 4/4 รายการแล้ว — พร้อมสำหรับการทบทวนขั้นสุดท้ายก่อนลงนาม',
      items: [
        {
          id: 'term_renewal',
          title: 'ตรวจระยะเวลาสิ้นสุดและเงื่อนไขการต่ออายุสัญญาแล้ว',
          detail: 'มั่นใจว่ามีวันหมดอายุชัดเจน ไม่ติดกับดักตลอดชีพ (In Perpetuity) หรือต่ออายุอัตโนมัติฝ่ายเดียว',
        },
        {
          id: 'money_killfee',
          title: 'ตกลงเรื่อง Kill Fee, ค่าใช้จ่าย และการหักเงินชัดเจนแล้ว',
          detail: 'กำหนดรอบจ่ายเงิน (เช่น Net-30), ค่าชดเชยหากยกเลิกงาน และเพดานค่าใช้จ่ายที่นำมาหักได้',
        },
        {
          id: 'flags_counter',
          title: 'ตรวจสอบจุด Red / Yellow Flags และร่างข้อโต้แย้ง (Counter-Offer) แล้ว',
          detail: 'ทบทวนข้อสัญญาความเสี่ยงสูงทั้งหมดและเตรียมข้อความต่อรองส่งให้คู่สัญญาเรียบร้อย',
        },
        {
          id: 'split_contract',
          title: 'ยืนยันสัดส่วน Split Sheet ครบ 100% และตรงกับข้อสัญญาแล้ว',
          detail: 'ยอดรวม Publishing 100% และ Master 100% ครบทุกคน และไม่ขัดแย้งกับเงื่อนไขสัญญาหลัก',
        },
      ],
    },
  },

  en: {
    meta: {
      title: 'The Deal Guardian — Contract Protection for Artists & Creators',
      htmlLang: 'en',
      numberLocale: 'en-US',
    },
    nav: {
      ariaLabel: 'Main navigation',
      home: 'Home',
      scanner: 'Contract Scanner',
      splitSheet: 'Split Sheet',
      guide: 'User Guide',
      analytics: 'Admin Login',
      contactUs: 'Contact Us',
    },
    footer: {
      left: 'The Deal Guardian · Contract & Split Sheet toolkit for independent artists and creators',
      right: 'AI analysis supports deal preparation and negotiation and does not constitute formal legal advice.',
      termsBtn: 'Terms of Service',
    },
    tosModal: {
      eyebrow: 'Legal Disclaimer & Terms of Service',
      title: 'Terms of Service & Legal Disclaimer',
      subtitle: 'Please review these terms and limitations of liability before relying on any output or template.',
      closeAria: 'Close Terms of Service modal',
      acknowledgeBtn: 'I Understand',
      sections: [
        {
          heading: '1. No Legal Advice or Attorney-Client Relationship',
          body: 'All features on The Deal Guardian—including AI contract scans, negotiation drafts, assistant replies, and Split Sheet templates—are provided strictly for general informational and preparation purposes. Nothing on this site constitutes formal legal advice, legal representation, or creates an attorney-client relationship.',
        },
        {
          heading: '2. Sole Responsibility of the User',
          body: 'You are solely responsible for how you interpret, edit, negotiate, sign, or enforce any contract or Split Sheet. If any error, omission, dispute, financial loss, or legal issue arises from using this website or relying on its outputs, you assume 100% of the responsibility and risk; the website and its creator are not involved or liable.',
        },
        {
          heading: '3. Disclaimer of Warranties & Limitation of Liability',
          body: 'This website and its tools are provided strictly "AS IS" without warranties of accuracy, completeness, or legal enforceability. Under no circumstances shall The Deal Guardian, its founder, or its contributors be liable for any direct, indirect, incidental, or consequential damages, lawsuits, or legal disputes resulting from your use of this service.',
        },
        {
          heading: '4. Consult a Licensed Attorney',
          body: 'Laws and industry standards vary by jurisdiction and deal context. Always review final agreements carefully and consult a qualified, licensed attorney before signing binding contracts or transferring rights.',
        },
      ],
    },
    contactModal: {
      title: 'Contact Us',
      subtitle: 'Have questions, feature ideas, or feedback? Reach us on Instagram or YouTube below.',
      closeAria: 'Close contact modal',
      emailLabel: 'Instagram',
      founderBadge: '(Founder)',
      copyEmail: 'Copy Link',
      copiedEmail: 'Link Copied',
      sendEmail: 'Open Instagram',
      youtubeLabel: 'YouTube',
      youtubeBadge: '(Official Channel)',
      openYoutube: 'Open YouTube',
    },
    apiErrors: {
      serverErrorPrefix: 'Server error',
      invalidResponse: 'Incomplete response received from the server. Please try scanning again.',
      timeout: 'Analysis timed out (over 50 seconds). Please check your file or connection and try again.',
      networkError: 'Unable to reach the contract analysis server. Please check your connection and try again.',
    },
    welcome: {
      ariaLabel: 'Welcome to The Deal Guardian',
      headline: 'Welcome to The Deal Guardian',
      subtitle: "Built for Artists' Best Interests",
      cta: 'Get Started',
    },
    home: {
      eyebrowBrand: 'The Deal Guardian',
      eyebrowAudience: 'For Independent Artists, Songwriters, Producers & Creators',
      heroTitle: 'Understand Every Clause Before You Sign',
      heroSubtitle:
        'An AI-powered deal guardian for record label, producer, and brand sponsorship contracts. Translate legalese into plain language, flag hidden traps, and generate counter-offer emails plus Split Sheets in one place.',
      ctaScanner: 'Analyze a Contract Now',
      ctaSplitSheet: 'Create a Split Sheet',
      ctaGuide: 'View User Guide Below',
      section1Label: '01. Why We Built This',
      section1Title: "Don't lose lifelong creative rights over a single page of legalese",
      section1Body:
        'Most independent artists and creators do not have a dedicated entertainment lawyer reviewing every deal. Faced with a dense 10-page PDF, many sign quickly just to keep momentum—only to discover later when a track or video takes off that their rights are gone.',
      painPoints: [
        {
          title: 'Perpetual Rights & Work-for-Hire Traps',
          body: 'Many agreements quietly claim lifetime ownership of your Master recordings, likeness, or voice—including perpetual AI training rights.',
        },
        {
          title: 'Hidden Deductions, Net-90 Delays & Missing Kill Fees',
          body: 'Unfavorable clauses like 90-day payout waits, 25% overhead deductions before splits, or zero compensation when a client cancels mid-project.',
        },
        {
          title: 'Collaborating Without Written Splits From Day One',
          body: 'Once streaming royalties start rolling in, verbal agreements quickly turn into disputes. Signing a Split Sheet right after a session prevents team fallout.',
        },
      ],
      section2Label: '02. How It Helps',
      section2Title: 'Two essential tools artists and creators rely on before every release',
      tool1Tag: 'TOOL 01 · CONTRACT SCANNER',
      tool1Time: 'Scan takes ~3–5 seconds',
      tool1Title: 'Spot Contract Traps & Draft Counter-Offer Emails Automatically',
      tool1BodyPrefix: 'Upload a PDF or paste contract text to get a Fairness Score (0–10), isolated ',
      tool1BodyHighlight: 'Red Flags',
      tool1BodySuffix:
        ' you should never sign as-is, actionable revision strategies, and a polite, firm negotiation email ready to copy and send.',
      tool1Cta: 'Open Contract Scanner',
      toolGuideLink: 'See Visual Walkthrough ↓',
      tool2Tag: 'TOOL 02 · SPLIT SHEET GENERATOR',
      tool2Title: 'Build Music Split Sheets & Confirm Ownership in Seconds',
      tool2Body:
        'Enter the track title, collaborators, and Publishing / Master percentages. Totals validate to 100% automatically, ready to copy into group chat or print to PDF.',
      tool2Cta: 'Open Split Sheet Generator',
      guideSectionLabel: '03. USER GUIDE',
      guideTitle: 'Step-by-Step Guide with Live UI Previews',
      guideSubtitle:
        'Choose a topic below to inspect exact screen elements and start protecting your deals immediately.',
      guideTabs: {
        scanner: '1. Scanning Contracts (4 Steps)',
        splitSheet: '2. Creating Split Sheets (2 Steps)',
        tips: '3. Key Contract Terms to Know',
      },
      guideScanner: {
        step1Tag: 'STEP 01 · PREPARE YOUR CONTRACT',
        step1Title: 'Upload a PDF or Paste Contract Text',
        step1Intro: 'Pick whichever method is fastest for you:',
        step1Point1Label: 'Option 1:',
        step1Point1Text:
          'Drag and drop your contract PDF into the dashed upload box or browse from your device (supports Thai, English, and Chinese up to 15 MB).',
        step1Point2Label: 'Option 2:',
        step1Point2TextBefore: 'Paste text from an email or chat, or click ',
        step1Point2Highlight: '"Good / Bad Sample Contracts"',
        step1Point2TextAfter: ' to test a realistic deal immediately.',
        preview1Caption: 'UI Preview: Upload Dropzone & Contract Text Input',
        preview1Badge1: '1. Select PDF File',
        preview1DropText: 'Drag & drop your contract PDF here, or click to browse',
        preview1Badge2: '2. Or Test Samples / Paste Text',
        preview1Chip1: 'Good Deals (5)',
        preview1Chip2: 'Bad Deals (5)',
        step2Tag: 'STEP 02 · RUN THE AUDIT',
        step2Title: 'Click the Gold "Analyze Contract" Button',
        step2BodyPrefix: 'Once your file or text is ready, click the gold button and wait ',
        step2Time: '3–5 seconds',
        step2BodySuffix: ' for a full 4-pillar breakdown.',
        preview2Caption: 'UI Preview: Analyze Contract Button',
        preview2Badge: 'Click to Start Scan',
        preview2Button: 'Analyze Contract Now',
        step3Tag: 'STEP 03 · READ FAIRNESS SCORE & RED FLAGS',
        step3Title: 'Review the 0–10 Score and Crimson Red Flag Card',
        step3Bullets: [
          {
            label: 'Score 0.0 – 4.5 (Red):',
            text: 'Severely one-sided. Do not sign until key clauses are renegotiated.',
          },
          {
            label: 'Score 4.6 – 7.4 (Gold):',
            text: 'Moderate risk. Acceptable baseline, but several terms should be tightened.',
          },
          {
            label: 'Score 7.5 – 10 (Green):',
            text: 'Artist-friendly and aligned with fair industry standards.',
          },
          {
            label: 'Red Flags Card:',
            text: 'Highlights critical traps such as perpetual rights buyouts or hidden deductions.',
          },
        ],
        preview3Caption: 'UI Preview: Fairness Verdict & Red Flags Card',
        preview3Status: 'High Risk / Unfavorable Terms',
        preview3Verdict: 'Heavily one-sided deal — renegotiation strongly advised',
        preview3ScoreLabel: 'Fairness Score',
        preview3RedTitle: 'Critical Red Flags',
        preview3RedCount: '2 Risks Found',
        preview3RedItem: '1. Perpetual Master Ownership Buyout (In Perpetuity)',
        preview3RedImpact: 'Impact: You permanently lose ownership of your recordings even after the term ends.',
        step4Tag: 'STEP 04 · NEGOTIATE & SEND EMAIL',
        step4Title: 'Review Counter-Offers & Click "Copy Email"',
        step4Body1: 'Scroll down for the ',
        step4Highlight1: 'Counter-Offer Strategy',
        step4Body2: ' comparing original clauses against fair alternatives, plus the ',
        step4Highlight2: 'Copy Email',
        step4Body3: ' button for a ready-to-send negotiation draft.',
        preview4Caption: 'UI Preview: Counter-Offer Strategy & Email Draft',
        preview4CounterTitle: 'Counter-Offer: Rights Term',
        preview4Old: 'Current: Perpetual Ownership (In Perpetuity)',
        preview4New: 'Counter: 5–7 Year License with Automatic Reversion',
        preview4EmailTitle: 'Negotiation Draft Email',
        preview4CopyBtn: 'Copy Email',
        preview4EmailBody:
          'Hi [Label/Brand Team], thank you for sending over the draft agreement. Before signing, we would like to propose a few adjustments...',
      },
      guideSplit: {
        step1Tag: 'STEP 01 · TRACK & COLLABORATOR DETAILS',
        step1Title: 'Enter Track Info, Contributors & Ownership Splits',
        step1Bullets: [
          {
            label: '1. Enter Track & Artist Info:',
            text: 'Add the song title, agreement date, and optional ISRC code.',
          },
          {
            label: '2. Add All Contributors:',
            textBefore: 'Click ',
            highlight: '"Add Collaborator"',
            textAfter: ' for every vocalist, songwriter, and producer involved.',
          },
          {
            label: '3. Auto-Balance Shares:',
            textBefore: 'Splitting evenly? Click ',
            highlight: '"Split Equally"',
            textAfter: ' to divide both Publishing and Master shares to 100% instantly.',
          },
        ],
        preview1Caption: 'UI Preview: Collaborators & Live 100% Validation Strip',
        preview1Header: '02. Collaborators & Ownership Splits (%)',
        preview1SplitBtn: 'Split Equally',
        preview1AddBtn: 'Add Collaborator',
        preview1PubValid: 'Publishing Total: 100.0%',
        preview1MasterInvalid: 'Master Total: 80.0% (Must equal 100%)',
        preview1HintPrefix: 'Totals turn ',
        preview1HintGreen: 'emerald green (100.0%)',
        preview1HintMid: ' when valid, and warn in ',
        preview1HintRed: 'red',
        preview1HintSuffix: ' until both totals equal 100%.',
        step2Tag: 'STEP 02 · CONFIRM OR EXPORT PDF',
        step2Title: 'Copy Chat Summary or Print Signed PDF',
        step2Intro: 'The live preview on the right updates as you type. When ready, choose:',
        step2Bullets: [
          {
            label: '"Copy Confirmation Summary":',
            text: 'Copies a clean text summary to paste into WhatsApp, LINE, or email so collaborators can reply to confirm.',
          },
          {
            label: '"Print / PDF":',
            text: 'Generates a clean, watermarked Split Sheet with signature lines for every contributor.',
          },
        ],
        preview2Caption: 'UI Preview: Live Agreement & Export Actions',
        preview2CopyBtn: 'Copy Confirmation Summary',
        preview2PrintBtn: 'Print / PDF',
        preview2DocHeader: 'Music Split Sheet Agreement',
        preview2DocTitle: 'Midnight in Bangkok',
        preview2DocRow: 'KittiBeat (Producer)',
      },
      guideTips: {
        cards: [
          {
            title: 'Master Rights vs. Publishing Rights',
            body: 'Master covers the final audio recording (streaming & sales). Publishing covers the underlying lyrics and melody (live performance, covers, and sync licensing royalties).',
          },
          {
            title: 'In Perpetuity',
            body: 'Means the other party keeps rights to your music, image, or voice forever with no expiration date. Negotiate for a clear fixed term (e.g., 3–7 years or campaign-limited).',
          },
          {
            title: 'Net-90 & Kill Fee',
            body: 'Net-90 forces you to wait 90 days after delivery to get paid (push for Net-30). A Kill Fee guarantees partial payment if a client cancels after production starts.',
          },
          {
            title: 'Exclusivity',
            body: 'Restricts you from working with competitors or releasing elsewhere. Always verify how narrow the category is and the exact number of months.',
          },
        ],
        disclaimer:
          'Analyses and split sheets generated in this app help artists and creators prepare before negotiations. For high-value or long-term binding contracts, always consult a qualified entertainment attorney before signing.',
      },
      bottomStrip: {
        title: 'Ready to audit your next deal?',
        subtitle: 'Upload a contract PDF or test one of our realistic sample deals right now.',
        splitBtn: 'Open Split Sheet',
        scanBtn: 'Analyze a Contract',
      },
      overviewCard: {
        eyebrow: 'Toolkit & 4-Pillar Snapshot',
        toolsTitle: '2 Core Tools',
        tool1Label: 'Contract Scanner',
        tool1Summary: 'Flag traps, score fairness 0–10 & copy clause counter-offers',
        tool2Label: 'Split Sheet Generator',
        tool2Summary: 'Validate 100% Pub/Master splits, cross-check deals & export',
        pillarsTitle: '4 Audit Pillars',
        pillars: [
          { code: '01', title: 'Fairness Score 0–10', summary: 'Instant benchmark against fair industry deals' },
          { code: '02', title: 'Ownership & Rights', summary: 'Catch perpetual Master & Publishing buyouts' },
          { code: '03', title: 'Money & Deductions', summary: 'Spot hidden fees, Net-90 waits & Kill Fees' },
          { code: '04', title: 'Control & Lock-in', summary: 'Audit exclusivity & unilateral auto-renewals' },
        ],
      },
    },
    scanner: {
      eyebrow: [
        'Music Business & Creator Deal Strategist',
        '4-Pillar Risk Audit',
        'Ready-to-Send Counter Offer',
      ],
      heroTitle: 'Contract Protection for Independent Artists & Creators',
      heroSubtitle:
        'Upload a contract PDF or paste deal text you received. Our AI uncovers unfair clauses, rights traps, hidden deductions, and writes a professional counter-offer email before you sign.',
      pillarsHeader: [
        '01. Fairness Score (0-10)',
        '02. Ownership & Rights',
        '03. Money & Hidden Deductions',
        '04. Control & Lock-in',
      ],
      guideButton: 'User Guide',
      uploadLabel: 'Upload Contract File (PDF or TXT)',
      maxFileSize: 'Max 15 MB',
      pdfReadyPrefix: 'PDF ready · ',
      removeFileAria: 'Remove uploaded file',
      dropzoneTitle: 'Drag & drop your contract PDF here, or click to select',
      dropzoneSubtitle: 'Supports PDF contracts in Thai, English, and Chinese',
      errUnsupportedType: 'Only PDF (.pdf) or plain text (.txt, .md) files are supported.',
      errFileTooLarge: 'File exceeds 15 MB. Please upload a smaller file or paste the contract text instead.',
      errReadText: 'Could not read the text file.',
      errReadPdf: 'Could not read the PDF file.',
      orSeparator: 'Or paste contract text below',
      textareaLabel: 'Contract / Agreement Text (Paste Contract Text)',
      goodSamplesBtn: 'Sample Fair Deals',
      badSamplesBtn: 'Sample Risky Deals',
      goodSamplesBanner: 'Fair Contract Samples · Balanced artist-friendly terms (select 1 to test)',
      badSamplesBanner: 'Risky Contract Samples · Common traps and red flags (select 1 to test)',
      closeSamplesAria: 'Close sample contracts panel',
      selectedSample: 'Selected',
      useSample: 'Use Sample',
      textareaPlaceholder:
        'Paste text from a Record Label, Producer, Publishing, Distribution, or Brand Sponsorship agreement here...',
      errorTitle: 'Unable to Analyze Contract',
      analyzingBtn: 'Auditing 4 Contract Pillars...',
      analyzeBtn: 'Analyze Contract Now',
      pillarCards: [
        {
          title: '01. Ownership & Rights Trap',
          body: 'Detects hidden Work-for-Hire wording and perpetual (In Perpetuity) Master or Publishing buyouts.',
        },
        {
          title: '02. Money & Hidden Deductions',
          body: 'Exposes hidden overhead deductions, 100% cross-collateralized recoupment, Net-90 delays, and missing Kill Fees.',
        },
        {
          title: '03. Control & Lock-in Clauses',
          body: 'Checks overly broad Exclusivity bans, unilateral auto-renewals, and loss of creative approval.',
        },
      ],
      privacyNote:
        'Your contract files and text are analyzed in real time on our server and are never stored.',
    },
    report: {
      topLabel: 'Contract Audit Result',
      title: 'Deal Guardian Report',
      guideBtn: 'How to Read Report',
      newScanBtn: 'Scan Another Contract',
      statusHighRisk: 'High Risk / Heavily One-Sided',
      statusMediumRisk: 'Moderate Risk / Renegotiation Advised',
      statusLowRisk: 'Fair Industry Standard / Low Risk',
      fairnessScoreLabel: 'Fairness Score',
      pillarTitles: {
        ownership: 'Ownership & Rights',
        money: 'Money & Deductions',
        control: 'Control & Lock-in',
      },
      redFlagsTitle: 'Critical Red Flags',
      redFlagsCountPrefix: '',
      redFlagsCountSuffix: ' Risks Found',
      redFlagsEmpty: 'No critical red flags were detected in this contract.',
      clauseRefLabel: 'Clause Ref:',
      artistImpactLabel: 'Impact on Artist:',
      yellowFlagsTitle: 'Caution Items & Ambiguous Clauses (Yellow Flags)',
      yellowFlagsUnit: 'Items',
      counterTitle: 'Counter-Offer Strategy',
      counterSubtitle: 'Recommended edits before signing',
      currentTermLabel: 'Current Contract Term',
      recommendedCounterLabel: 'Recommended Counter-Offer',
      rationaleLabel: 'Business Rationale:',
      draftTitle: 'Negotiation Draft Email',
      draftSubtitle: 'Ready to copy-paste as-is, or customize the subject and body directly below before sending.',
      copiedBtn: 'Copied',
      copyBtn: 'Copy Email',
      subjectLabel: 'Subject',
      bodyLabel: 'Email Body',
      draftEditHint: 'You can edit any wording or numbers directly below before clicking Copy Email.',
      resetDraftBtn: 'Restore Original',
      clauseCounterOffer: {
        triggerBtn: 'Counter-Offer / Objection',
        closeBtn: 'Hide Counter-Offer',
        toneLabel: 'Negotiation Tone:',
        tones: {
          compromise: 'Compromise',
          protective: 'Maximum Protection',
          master_publishing: 'Revise Master & Publishing',
        },
        aiRefineBtn: 'Refine with AI',
        aiRefiningBtn: 'Refining...',
        copyBtn: 'Copy Counter-Offer',
        copiedBtn: 'Copied',
        hintText: 'You can edit names or percentages below before copying into your email or chat.',
      },
      verdictCard: {
        triggerBtn: 'Download Verdict Card',
        modalTitle: 'Deal Verdict Card',
        modalSubtitle: 'High-resolution social share card with zero private contract details.',
        privacyNotice:
          'Privacy First: Only the Fairness Score, risk status, and flag counts appear on this image—never contract text, file names, or party names.',
        ratioLabel: 'Aspect Ratio',
        ratioPortrait: '1080 × 1350 (Portrait / IG)',
        ratioSquare: '1080 × 1080 (Square 1:1)',
        downloadBtn: 'Download PNG',
        generatingBtn: 'Rendering Card...',
        closeBtn: 'Close',
        cardEyebrow: 'Deal Verdict Summary',
        cardScoreLabel: 'Fairness Score',
        cardRedFlags: 'Red Flags',
        cardYellowFlags: 'Yellow Flags',
        cardDisclaimer:
          'Note: Preliminary deal-risk screening for negotiation prep only — not formal legal advice.',
        statusDescLow: 'Terms align closely with balanced creator standards. Confirm minor details before signing.',
        statusDescMedium: 'Several clauses warrant revision. Send a counter-offer on flagged points before signing.',
        statusDescHigh: 'Materially one-sided terms detected. Do not sign until core rights and payment clauses are revised.',
        cardUrl: 'https://the-deal-guardian.ai.studio/',
      },
      executiveBar: {
        barAria: 'Executive contract summary bar',
        fairnessLabel: 'Fairness',
        redLabel: 'Red Flags',
        yellowLabel: 'Yellow Flags',
        jumpToEmailBtn: 'Jump to Email',
      },
      sourceHighlight: {
        viewBtn: 'View Source Clause',
        activeBtn: 'Highlighting Source',
        sectionTitle: 'Source Contract Text',
        sectionSubtitle: 'Your submitted contract text with referenced risk clauses highlighted',
        clearBtn: 'Clear Highlight',
        activeFlagPrefix: 'Focused Clause:',
        matchedHint: 'Matched and highlighted the referenced clause in your contract text.',
        approxHint: 'Highlighted the closest matching paragraph in your contract text.',
        noMatchHint: 'No verbatim phrase match found in the pasted text; inspect nearby clauses.',
        pdfOnlyNotice:
          'This scan analyzed an uploaded PDF file directly, so plain-text highlighting is unavailable (source highlighting works with pasted text or .TXT uploads).',
        noTextNotice: 'No source contract text is available to display.',
      },
    },
    splitSheet: {
      eyebrow: [
        'Split Sheet Generator',
        'Publishing & Master Ownership',
        'Instant Collaborator Confirmation',
      ],
      title: 'Split Sheet Generator',
      subtitle:
        'Enter the track title, collaborators, and Publishing / Master ownership percentages to create a verifiable agreement before releasing music.',
      guideBtn: 'User Guide',
      sec1Title: '01. Track Information',
      songTitleLabel: 'Track Title',
      songTitlePlaceholder: 'e.g., Midnight in Bangkok',
      artistLabel: 'Primary Artist / Project',
      artistPlaceholder: 'Artist or band name',
      dateLabel: 'Agreement Date',
      isrcLabel: 'ISRC Code (Optional)',
      isrcPlaceholder: 'e.g., US-A01-26-00001',
      sec2Title: '02. Collaborators & Ownership Splits (%)',
      splitEquallyBtn: 'Split Equally',
      addCollabBtn: 'Add Collaborator',
      pubTotalLabel: 'Publishing Total:',
      masterTotalLabel: 'Master Total:',
      mustEqual100: '(Must equal 100%)',
      collabPrefix: 'Collaborator #',
      removeCollabAriaPrefix: 'Remove collaborator #',
      removeBtn: 'Remove',
      nameLabel: 'Full Name / Stage Name',
      namePlaceholder: 'e.g., KittiBeat',
      roleLabel: 'Role',
      contactLabel: 'Email / Contact or IPI / PRO Number (Optional)',
      contactPlaceholder: 'e.g., kitti@studio.com or PRO IPI #',
      pubSplitLabel: 'Publishing Split % (Lyrics/Melody)',
      masterSplitLabel: 'Master Split % (Audio Recording)',
      notesLabel: 'Additional Agreement Notes',
      defaultNotes:
        'All parties agree to the ownership splits stated in this document, which may be used as confirmation with Performing Rights Organizations (PRO) and music distributors.',
      rolePresets: [
        'Vocalist',
        'Producer/Beatmaker',
        'Mix/Master',
        'Lyricist',
        'Composer / Melody',
        'Featured Artist',
      ],
      quickRolesLabel: 'Quick Role Presets:',
      quickRoleButtons: [
        { presetIndex: 0, label: '+ Vocalist' },
        { presetIndex: 1, label: '+ Producer/Beatmaker' },
        { presetIndex: 2, label: '+ Mix/Master' },
        { presetIndex: 3, label: '+ Lyricist' },
      ],
      smartPresetsLabel: 'Industry Smart Presets:',
      smartPresetsHint: 'Apply balanced 100% Publishing & Master splits in one click',
      smartPresets: {
        producer5050: 'Producer 50 / Artist 50',
        beatLease: 'Beat Lease (Producer 50 Pub / 0 Master)',
        producerPoints: 'Producer Points (50 Pub / 20 Master)',
        threeWayCollab: '3-Way Track (40 / 40 / 20)',
      },
      resetFormBtn: 'Reset Form',
      checkContractBtn: 'Check Against Contract',
      checkingContractBtn: 'Checking Contract...',
      contractCheck: {
        panelTitle: 'Split Sheet vs. Contract Comparison',
        sourcePrefix: 'Source:',
        statusAligned: 'Aligned with Contract',
        statusWarning: 'Needs Review',
        statusConflict: 'Conflict Detected',
        clauseLabel: 'Contract Term:',
        splitLabel: 'Split Sheet:',
        recommendLabel: 'Recommendation:',
        noContractTitle: 'No Contract Loaded Yet',
        noContractDesc:
          'Paste key contract clauses below to check your splits immediately, or scan a full PDF in Contract Scanner first.',
        pastePlaceholder: 'Paste Master / Publishing / Royalty contract clauses here...',
        runCheckNowBtn: 'Check Against Pasted Text',
        goToScannerBtn: 'Open Contract Scanner',
        closePanelAria: 'Close contract comparison panel',
      },
      copiedSummaryBtn: 'Summary Copied',
      copySummaryBtn: 'Copy Text Summary',
      overviewBtn: 'View Overview',
      generatingOverviewBtn: 'Rendering Image...',
      overviewModalTitle: 'Split Sheet Image Overview (PNG)',
      overviewModalSubtitle: 'Review the full document sheet and save it directly as a high-resolution image file.',
      saveImageBtn: 'Save Image (PNG)',
      closeOverviewBtn: 'Close',
      printPdfBtn: 'Print / PDF',
      docAgreementHeader: 'Music Split Sheet Agreement',
      docFallbackSongTitle: 'Track Title',
      docArtistPrefix: 'Artist:',
      docDatePrefix: 'Date:',
      docTableCollab: 'Collaborator / Role',
      docTablePub: 'Pub %',
      docTableMaster: 'Master %',
      docCollabFallbackPrefix: 'Collaborator #',
      docTotalLabel: 'Total',
      docNotesHeader: 'Additional Terms',
      docSignPrefix: 'Signature:',
      docSignFallbackPrefix: 'Collaborator #',
      summaryText: {
        header: 'MUSIC SPLIT SHEET AGREEMENT',
        song: 'Track Title:',
        artist: 'Artist / Project:',
        date: 'Agreement Date:',
        isrc: 'ISRC Code:',
        colleaguesHeader: 'Collaborators & Ownership Splits:',
        role: 'Role:',
        pub: 'Publishing (Lyrics/Melody):',
        master: 'Master (Sound Recording):',
        totalPub: 'Total Publishing:',
        totalMaster: 'Total Master:',
        notesHeader: 'Agreement Notes:',
        footerReply:
          'Please reply to this message with "Confirmed as stated above" to record mutual agreement.',
        footerBrand: 'Generated by The Deal Guardian',
        fallbackSong: '[Untitled Track]',
        fallbackArtist: '[Unspecified Artist]',
      },
    },
    royaltySimulator: {
      sectionTitle: 'Royalty & Advance Simulator',
      sectionSubtitle:
        'Adjust projected streams, royalty percentage, advance, and recoupable expenses to calculate real-time artist payout.',
      toggleOpenBtn: 'Open Royalty & Advance Simulator',
      toggleCloseBtn: 'Hide Simulator',
      currencyLabel: 'Display Currency',
      rateLabel: 'Blended DSP Rate',
      rateUnitSuffix: '/ stream',
      presetsLabel: 'Quick Scenarios:',
      presets: {
        majorTrap: '18% Deal (MV & Advance Recoup)',
        fair5050: 'Balanced 50/50 Split',
        indie85: 'Independent 85% Distro',
      },
      streamsLabel: 'Projected Streams',
      shareLabel: 'Artist Royalty Share (%)',
      advanceLabel: 'Recoupable Advance',
      expensesLabel: 'Recoupable Expenses (MV / Marketing / Studio)',
      netPayoutTitle: 'Net Royalty Payout to Artist (After Recoupment)',
      stillRecoupingBadge: 'Unrecouped — Net Royalty Payout is 0',
      recoupedReadyBadge: 'Recouped — Positive Royalty Payable',
      zeroPayoutNote:
        'Your royalty earnings have not yet covered the advance and recoupable costs, so payable royalties remain 0.',
      recoupProgressLabel: 'Recoupment Payback Progress',
      grossRevenueRow: 'Gross Streaming Revenue (100%)',
      artistEarnedRow: 'Your Gross Royalty Share (Before Debt)',
      lessRecoupRow: 'Less: Advance + Recoupable Costs',
      remainingDebtRow: 'Remaining Unrecouped Balance',
      breakEvenRow: 'Streams Required to Break Even',
      streamsUnit: 'streams',
      unreachableLabel: 'Cannot recoup at 0% share',
      rateDisclaimer:
        'Client-side estimate only (reference FX: 1 USD ≈ 34 THB). Actual DSP payouts vary by territory, tier, and platform.',
    },
    localVault: {
      title: 'Local Vault · Recent Scans',
      subtitle: 'Stores your latest 5 scans locally in this browser to reopen or compare contract revisions.',
      privacyNote: 'Saved exclusively in your browser localStorage — never uploaded to any server.',
      toggleShowBtn: 'Open Recent Scans & Compare',
      toggleHideBtn: 'Hide Local Vault',
      emptyState: 'No saved scans in this browser yet. Future analyses will appear here automatically.',
      savedCountSuffix: 'saved',
      activeLabel: 'Currently Viewing',
      openBtn: 'Open Report',
      compareSelectBtn: 'Select to Compare',
      compareSelectedBtn: 'Selected',
      compareWithActiveBtn: 'Compare with Current',
      deleteBtnAria: 'Remove entry from Local Vault',
      clearAllBtn: 'Clear History',
      confirmClearBtn: 'Confirm Clear All',
      cancelClearBtn: 'Cancel',
      sourcePdf: 'PDF File',
      sourceText: 'Contract Text',
      scoreLabel: 'Fairness',
      redLabel: 'Red Flags',
      yellowLabel: 'Yellow Flags',
      compareCardTitle: 'Contract Draft Comparison',
      compareCloseBtn: 'Close Comparison',
      olderDraftLabel: 'Earlier Draft (Baseline)',
      newerDraftLabel: 'Newer Draft / Comparison',
      scoreChangeLabel: 'Fairness Score Change',
      redChangeLabel: 'Red Flags Change',
      yellowChangeLabel: 'Yellow Flags Change',
      resolvedRisksLabel: 'Resolved / Removed Red Flags',
      persistingRisksLabel: 'Persisting Red Flags',
      newRisksLabel: 'Newly Flagged Risks',
      noResolvedRisks: 'No prior Red Flags were eliminated between these two drafts.',
      noNewRisks: 'No new Red Flags introduced.',
      pickTwoHint: 'Select 2 saved scans to compare Fairness Score and Red Flag changes side-by-side.',
    },
    donation: {
      triggerBtn: 'Support / Donation',
      modalEyebrow: 'Support The Deal Guardian',
      modalTitle: 'Support App Development',
      closeAria: 'Close donation dialog',
      thankYouTitle: 'Thank you for your donation. Happy to serve you!',
      thankYouSubtitle:
        'We have received your transfer slip and details. Every contribution helps us keep building free tools for independent artists and creators.',
      thankYouEmojiAria: 'Thank you prayer hands',
      sendAnotherBtn: 'Submit Another Slip',
      closeBtn: 'Close',
      accountPrompt: 'Support via SCB Account',
      copyAccount: 'Copy Account',
      copiedAccount: 'Account Copied',
      donorNameLabel: 'Donor Name',
      donorNamePlaceholder: 'Your name, artist name, or studio...',
      amountLabel: 'Transfer Amount (THB)',
      amountPlaceholder: 'e.g., 99, 199, 500',
      slipLabel: 'Upload Transaction / Transfer Slip',
      slipReady: 'Slip uploaded and ready to submit',
      slipAlt: 'Transfer slip preview',
      removeSlipAria: 'Remove slip image',
      processingSlip: 'Preparing slip image...',
      uploadSlipPrompt: 'Click to upload transaction slip (.jpg, .png)',
      submitBtn: 'Upload Transaction & Submit',
      submittingBtn: 'Uploading...',
      errNameRequired: 'Please enter the donor name.',
      errAmountInvalid: 'Please enter a valid transfer amount (THB).',
      errSlipRequired: 'Please upload your transfer slip / transaction screenshot.',
      errProcessImage: 'Unable to process the slip image.',
      errSubmitFailed: 'Could not save donation record. Please try again.',
    },
    chatbot: {
      panelAria: 'In-app Help Assistant',
      headerTitle: 'Help Assistant',
      headerSubtitle: 'Ask about app features or contract terms anytime',
      resetAria: 'Start new conversation',
      closeAria: 'Close chat assistant',
      shortcutsLabel: 'Shortcuts:',
      shortcutScanner: 'Scan Contract',
      shortcutSplitSheet: 'Split Sheet',
      starterHeading: 'Popular Questions (click to ask):',
      starterQuestions: [
        'How do I scan a PDF contract?',
        'What is a Split Sheet and how do percentages work?',
        'How do I read Fairness Score and Red Flags?',
        'What do In Perpetuity and Net-90 mean?',
      ],
      welcomeMessage:
        "Hello! I'm The Deal Guardian Help Assistant.\nAsk me how to use the Contract Scanner, create a Split Sheet, or understand common music & creator contract terms.",
      typingLabel: 'Typing reply...',
      inputPlaceholder: 'Ask a question about using the app...',
      sendAria: 'Send message',
      openAria: 'Open help assistant chat',
      closeToggleAria: 'Close help assistant chat',
      toggleOpenLabel: 'Close Helper',
      toggleClosedLabel: 'Need Help?',
      errGeneric: 'Unable to get a response right now. Please try again.',
      errTimeout: 'Request timed out. Please try sending your question again.',
      errNetwork: 'Unable to connect to the assistant. Please check your internet connection.',
    },
    dashboard: {
      checkingAuth: 'Verifying founder permissions...',
      loginEyebrow: 'Founder Analytics Access',
      loginTitle: 'Sign in to View Analytics',
      loginDescPrefix: 'This Analytics Dashboard is restricted to the founder account',
      loginDescSuffix: ' to monitor visitors, contract scans, donations, and Google Analytics 4.',
      loginBtn: 'Sign In',
      loginErrorFallback: 'Unable to sign in with Google.',
      deniedBadge: 'Access Denied',
      deniedTitle: 'This account is not authorized to view analytics',
      deniedDesc1: 'You are currently signed in as',
      deniedDesc2: 'Please switch to the founder account to access the Analytics Dashboard.',
      signOutBtn: 'Sign Out',
      headerEyebrow: 'The Deal Guardian Analytics',
      headerTitle: 'Usage Analytics & Google Analytics Dashboard',
      ranges: {
        today: 'Today',
        '7d': '7 Days',
        '30d': '30 Days',
        all: 'All Time',
      },
      kpiVisitors: 'Unique Visitors',
      kpiPageViews: 'Page Views',
      kpiScans: 'Contract Scans',
      kpiSplitSheets: 'Split Sheets Used',
      kpiEmailCopiesPrefix: 'Negotiation emails copied: ',
      kpiEmailCopiesSuffix: '',
      chartTitle: 'Last 7 Days Activity',
      legendVisitors: 'Visitors',
      legendScans: 'Scans',
      legendSplits: 'Split Sheet',
      gaTitle: 'Google Analytics 4 (GA4)',
      gaConnected: 'Connected',
      gaNotSet: 'Not Configured',
      gaDescBefore: 'Paste your ',
      gaDescAfter:
        ' from Google Analytics 4 to send page_view, contract_scan, and split_sheet events directly to your GA4 property.',
      gaLabel: 'GA4 Measurement ID',
      gaSaveBtn: 'Save GA4 Measurement ID',
      gaSavingBtn: 'Saving...',
      gaSavedMsgPrefix: 'Connected Google Analytics (',
      gaSavedMsgSuffix: ') and saved permanently.',
      gaClearedMsg: 'Cleared Google Analytics Measurement ID.',
      gaErrorFallback: 'Unable to save Google Analytics settings.',
      pageViewsBreakdown: 'Page Views by Section',
      timesUnit: 'views',
      pageLabels: {
        home: 'Home',
        scanner: 'Contract Scanner',
        'split-sheet': 'Split Sheet',
        dashboard: 'Analytics',
      },
      eventLabels: {
        page_view: 'Page View',
        contract_scan: 'Contract Scan',
        split_sheet_copy: 'Copy Split Sheet',
        split_sheet_print: 'Print/PDF Split Sheet',
        email_copy: 'Copy Email Draft',
      },
      donationsTitle: 'Support & Donations (SCB 4058454859)',
      donationsRestrictedPrefix: 'Restricted strictly to the founder account (',
      donationsRestrictedSuffix: ').',
      donationsTotalLabel: 'Total:',
      donationsVerifiedLabel: 'Verified:',
      donationsCountPrefix: '',
      donationsCountSuffix: ' submissions',
      donationsKpiTotal: 'Total Donated in Range',
      donationsKpiVerified: 'Verified Amount',
      donationsKpiVerifiedSub: 'verified transactions',
      donationsKpiPending: 'Pending Slip Verification',
      donationsKpiPendingSub: 'pending review',
      donationsEmptyTitle: 'No donation slips uploaded in this date range',
      donationsEmptySubtitle:
        'When users submit a transfer slip via Support / Donation, donor names, amounts, and slip images will appear here.',
      colDate: 'Date & Time',
      colDonor: 'Donor Name',
      colAmount: 'Amount',
      colStatus: 'Status',
      colActions: 'Slip / Actions',
      statusVerified: 'Verified',
      statusPending: 'Pending',
      viewSlipBtn: 'View Slip',
      markPendingBtn: 'Mark Pending',
      markVerifiedBtn: 'Verify',
      confirmDeleteBtn: 'Confirm Delete',
      cancelBtn: 'Cancel',
      deleteAria: 'Delete donation record',
      activityTitle: 'Live Activity Log',
      activityShowingPrefix: 'Showing ',
      activityShowingMid: ' of ',
      activityShowingSuffix: ' events',
      activityEmptyTitle: 'No activity recorded in this date range',
      activityEmptySubtitle:
        'Page views, contract scans, and Split Sheet actions are recorded here in real time.',
      colActivityTime: 'Time',
      colActivityEvent: 'Event',
      colActivityPage: 'Page',
      colActivityDetail: 'Details',
      colActivitySession: 'Session ID',
      slipModalTitlePrefix: 'Transfer Slip · ',
      closeSlipAria: 'Close slip preview',
      slipAltPrefix: 'Donation slip from ',
      slipNotFound: 'No valid slip image found.',
      slipMarkPending: 'Mark as Pending Review',
      slipMarkVerified: 'Confirm Transfer Received',
      slipCloseBtn: 'Close',
      errUpdateStatus: 'Unable to update donation status.',
      errDeleteDonation: 'Unable to delete donation record.',
      excludeSelfLabel: 'Exclude this browser:',
      excludeSelfOn: 'ON',
      excludeSelfOff: 'OFF',
      excludeSelfTitle:
        'When ON, activity from this browser is never recorded in analytics, even after signing out.',
      sessionToolsLabel: 'Clean test data by Session:',
      sessionSelectPlaceholder: 'Select a Session ID...',
      thisBrowserTag: 'This browser',
      clearCurrentSessionBtn: 'Clear Current Session',
      deleteSelectedSessionBtn: 'Delete Session',
      confirmDeleteSessionPrefix: 'Confirm Delete (',
      confirmDeleteSessionSuffix: ')',
      deletingSessionBtn: 'Deleting...',
      deleteRowAria: 'Delete activity record',
      sessionClearedMsgPrefix: 'Cleared ',
      sessionClearedMsgSuffix: ' event(s) for that session.',
      sessionEmptyMsg: 'No stored events found for that session.',
      errDeleteSession: 'Unable to delete session activity logs.',
    },
    preSignChecklist: {
      eyebrow: 'Pre-Sign Ready Check',
      title: 'Pre-Sign Verification Checklist',
      subtitle: 'Confirm these four core safeguards before signing any agreement or releasing masters.',
      progressLabel: 'Readiness Progress',
      readyLabel: 'All Checkpoints Verified',
      resetBtn: 'Reset',
      completeBanner: 'All 4/4 checkpoints verified — ready for final review before signing.',
      items: [
        {
          id: 'term_renewal',
          title: 'Verified term length, end date, and renewal clauses',
          detail: 'Confirmed a clear expiration window with no hidden In Perpetuity or unilateral auto-renewal traps.',
        },
        {
          id: 'money_killfee',
          title: 'Confirmed Kill Fee, recoupment caps, and deductions',
          detail: 'Locked in clear payout timelines (e.g., Net-30), cancellation compensation, and allowable cost caps.',
        },
        {
          id: 'flags_counter',
          title: 'Reviewed Red / Yellow Flags and prepared Counter-Offers',
          detail: 'Inspected every flagged clause and drafted clear counter-proposals ready to send.',
        },
        {
          id: 'split_contract',
          title: 'Confirmed 100% Split Sheet matches the contract terms',
          detail: 'Both Publishing and Master shares total 100% and align with your agreement.',
        },
      ],
    },
  },

  zh: {
    meta: {
      title: 'The Deal Guardian — 音乐人与创作者的合约守护助手',
      htmlLang: 'zh-CN',
      numberLocale: 'zh-CN',
    },
    nav: {
      ariaLabel: '主导航栏',
      home: '首页',
      scanner: '合约扫描 (Scanner)',
      splitSheet: '版权分成表 (Split Sheet)',
      guide: '使用指南',
      analytics: '管理员登录',
      contactUs: '联系我们',
    },
    footer: {
      left: 'The Deal Guardian · 面向独立音乐人、词曲作者与创作者的合约审核及版权分成工具',
      right: 'AI 分析结果仅供谈判准备与风险提示参考，不构成正式法律意见。',
      termsBtn: 'Terms of Service (服务条款与免责声明)',
    },
    tosModal: {
      eyebrow: 'Legal Disclaimer & Terms of Service',
      title: '服务条款与法律免责声明',
      subtitle: '在使用本网站分析结果、谈判邮件或版权分成表前，请仔细阅读以下免责条款',
      closeAria: '关闭服务条款窗口',
      acknowledgeBtn: '我已了解并关闭',
      sections: [
        {
          heading: '1. 不构成正式法律意见 (No Legal Advice)',
          body: 'The Deal Guardian 提供的所有内容，包括 AI 合约扫描报告、谈判邮件草稿、智能助手回复及版权分成表 (Split Sheet) 模板，均仅作信息参考与谈判准备用途，不构成任何形式的正式法律意见或律师服务，亦不建立律师与委托人关系。',
        },
        {
          heading: '2. 用户自行承担全部责任 (User Sole Responsibility)',
          body: '用户基于本网站生成的信息、建议或文档所做出的任何修改、谈判、签署合约或法律行为，均由用户自行判断并承担全部风险与法律责任。若因使用本网站内容而产生任何错误、纠纷、损失或法律问题，均由用户自行负责，本网站及创始人概不涉入亦不承担任何责任。',
        },
        {
          heading: '3. 免责与责任限制 (No Liability)',
          body: '本平台按“现状 (As-Is)”提供服务，不对 AI 输出结果的准确性、完整性或法律效力作出任何明示或暗示的保证。在任何情况下，The Deal Guardian 及其创始人或开发者均不对因使用或无法使用本服务而导致的任何直接、间接、附带损害、经济损失或法律纠纷承担任何责任。',
        },
        {
          heading: '4. 签署前建议咨询执业律师',
          body: '不同国家与地区的著作权及合同法律规定存在差异。在签署任何具有法律约束力的协议或进行版权分配前，请务必自行核实条款并咨询当地持牌专业律师。',
        },
      ],
    },
    contactModal: {
      title: '联系我们 (Contact Us)',
      subtitle: '如有疑问、功能建议或使用反馈，欢迎通过下方 Instagram 或 YouTube 与我们联系',
      closeAria: '关闭联系窗口',
      emailLabel: 'Instagram',
      founderBadge: '(Founder)',
      copyEmail: '复制链接',
      copiedEmail: '已复制链接',
      sendEmail: '打开 Instagram',
      youtubeLabel: 'YouTube',
      youtubeBadge: '(Official Channel)',
      openYoutube: '打开 YouTube',
    },
    apiErrors: {
      serverErrorPrefix: '服务器错误',
      invalidResponse: '服务器返回数据不完整，请重新扫描尝试。',
      timeout: '扫描超时（超过 50 秒），请检查合约文件大小或网络连接后重试。',
      networkError: '无法连接至合约分析服务器，请检查网络后重试。',
    },
    welcome: {
      ariaLabel: '欢迎使用 The Deal Guardian',
      headline: '欢迎使用 The Deal Guardian',
      subtitle: '守护音乐人与创作者的权益',
      cta: '开始使用',
    },
    home: {
      eyebrowBrand: 'The Deal Guardian',
      eyebrowAudience: '专为独立音乐人、词曲作者、制作人与内容创作者打造',
      heroTitle: '落笔签字前，先看懂每一项条款',
      heroSubtitle:
        'AI 智能审查唱片合约、制作人协议与品牌赞助合作，将晦涩的法律条文转化为直白语言，标出隐形陷阱，并一站式生成专业谈判邮件与音乐版权分成表（Split Sheet）。',
      ctaScanner: '立即扫描合约 (Analyze Contract)',
      ctaSplitSheet: '制作分成表 (Split Sheet)',
      ctaGuide: '查看下方使用指南',
      section1Label: '01. 创立初衷 (Why We Built This)',
      section1Title: '倾注心血创作的作品，不该因一页法律条款而失去终身权益',
      section1Body:
        '大多数独立音乐人和创作者并没有专属律师审核每一份合同。面对动辄十页的英文或专业法律 PDF，大家往往为了推进合作而匆忙签字，直到作品走红后才发现版权已完全旁落他人。',
      painPoints: [
        {
          title: '永久买断与雇佣作品陷阱 (In Perpetuity & Work-for-Hire)',
          body: '许多合约暗含让唱片公司或品牌方终身持有母带（Master）、肖像或声音权力的条款，甚至包含无期限的 AI 训练授权。',
        },
        {
          title: '隐性扣费、Net-90 超长账期与缺失违约补偿 (Kill Fee)',
          body: '例如交付后需苦等 90 天结算、分成前先扣除 25% 管理杂费，或甲方中途取消项目却不支付任何补偿。',
        },
        {
          title: '合作创作时未在第一时间书面确认分成比例',
          body: '作品在流媒体产生收益后，口头约定极易引发纠纷。在完成创作当天签署 Split Sheet，能立刻避免团队决裂。',
        },
      ],
      section2Label: '02. 核心功能 (How It Helps)',
      section2Title: '音乐人与创作者每次发布作品前必备的两大工具',
      tool1Tag: '工具 01 · CONTRACT SCANNER',
      tool1Time: '扫描约需 3–5 秒',
      tool1Title: '自动揪出合约风险并生成谈判邮件草稿',
      tool1BodyPrefix: '只需上传 PDF 或粘贴条款文本，系统即可给出公平度评分（0–10），标出绝对不可轻签的 ',
      tool1BodyHighlight: '红旗警示 (Red Flags)',
      tool1BodySuffix: '、逐条修改建议，并撰写可直接复制发送的专业谈判邮件。',
      tool1Cta: '打开合约扫描器',
      toolGuideLink: '查看操作示例 ↓',
      tool2Tag: '工具 02 · SPLIT SHEET GENERATOR',
      tool2Title: '快速生成歌曲分成表，聊天群内即可确认',
      tool2Body:
        '填写歌名、合作者名单及 Publishing / Master 比例，系统自动校验总和是否为 100%，支持一键复制发群确认或打印导出带签名栏的 PDF。',
      tool2Cta: '打开分成表工具',
      guideSectionLabel: '03. 使用指南 (USER GUIDE)',
      guideTitle: '分步操作说明与真实界面示例',
      guideSubtitle: '选择下方主题查看每一步的操作要点，零门槛快速上手。',
      guideTabs: {
        scanner: '1. 如何扫描合约（4 步）',
        splitSheet: '2. 如何制作分成表（2 步）',
        tips: '3. 签约前必懂关键词',
      },
      guideScanner: {
        step1Tag: 'STEP 01 · 准备合约文件',
        step1Title: '上传 PDF 文件或粘贴合约文本',
        step1Intro: '任选以下最便捷的一种方式：',
        step1Point1Label: '方式 1：',
        step1Point1Text:
          '将合约 PDF 拖拽至虚线上传框或点击选择文件（支持中文、英文及泰文，最大 15 MB）。',
        step1Point2Label: '方式 2：',
        step1Point2TextBefore: '若条款在邮件或聊天中，可直接粘贴至文本框，或点击 ',
        step1Point2Highlight: '“优质合约 / 风险合约”',
        step1Point2TextAfter: ' 示例按钮立即体验。',
        preview1Caption: '界面示例：上传区与合约文本输入框',
        preview1Badge1: '1. 选择 PDF 文件',
        preview1DropText: '将合约 PDF 拖放到此处，或点击选择文件',
        preview1Badge2: '2. 或选择示例 / 粘贴文本',
        preview1Chip1: '优质合约 (5)',
        preview1Chip2: '风险合约 (5)',
        step2Tag: 'STEP 02 · 开始深度审核',
        step2Title: '点击金色按钮“立即扫描合约”',
        step2BodyPrefix: '放入文件或文本后点击金色按钮，仅需等待 ',
        step2Time: '3–5 秒',
        step2BodySuffix: '，系统将按四大维度生成完整分析报告。',
        preview2Caption: '界面示例：开始扫描按钮',
        preview2Badge: '点击此处开始扫描',
        preview2Button: '立即扫描合约 (Analyze Contract)',
        step3Tag: 'STEP 03 · 查看公平度评分与风险提示',
        step3Title: '查看 0–10 评分及深红风险卡片 (Red Flags)',
        step3Bullets: [
          {
            label: '0.0 – 4.5 分（红色）：',
            text: '条款严重不对等，切勿直接签字，请务必按建议要求修改。',
          },
          {
            label: '4.6 – 7.4 分（金色）：',
            text: '整体尚可，但存在多处值得进一步谈判优化的条款。',
          },
          {
            label: '7.5 – 10 分（绿色）：',
            text: '符合行业公平标准，风险较低。',
          },
          {
            label: '深红警示卡片 (Red Flags)：',
            text: '直击可能导致永久丧失版权或遭遇隐性扣款的危险条款。',
          },
        ],
        preview3Caption: '界面示例：公平度评分与红旗警示卡片',
        preview3Status: '高风险 / 条款严重不利',
        preview3Verdict: '合约严重不对等，不建议直接签署',
        preview3ScoreLabel: '公平度评分',
        preview3RedTitle: '严重风险条款 (Red Flags)',
        preview3RedCount: '发现 2 处风险',
        preview3RedItem: '1. 永久让渡母带版权 (In Perpetuity)',
        preview3RedImpact: '影响：即使合约期满，您也无法收回自己作品的母带权利。',
        step4Tag: 'STEP 04 · 制定谈判策略与发送邮件',
        step4Title: '查看谈判建议并点击“Copy Email”',
        step4Body1: '报告下方提供 ',
        step4Highlight1: '反制谈判策略',
        step4Body2: ' 对比原条款与建议方案，并附带 ',
        step4Highlight2: 'Copy Email',
        step4Body3: ' 按钮，可一键复制专业礼貌的谈判邮件。',
        preview4Caption: '界面示例：谈判策略与邮件草稿框',
        preview4CounterTitle: '谈判策略：授权期限',
        preview4Old: '原条款：永久转让权利 (In Perpetuity)',
        preview4New: '建议改为：5–7 年限时授权，到期自动归还',
        preview4EmailTitle: '谈判邮件草稿',
        preview4CopyBtn: 'Copy Email',
        preview4EmailBody:
          '您好 [厂牌/品牌团队]，感谢发送合约草案。在签署之前，我们希望能就以下几项条款做进一步协商调整...',
      },
      guideSplit: {
        step1Tag: 'STEP 01 · 填写歌曲与合作者信息',
        step1Title: '输入歌名、创作者名单及版权分成比例',
        step1Bullets: [
          {
            label: '1. 填写歌曲与主创信息：',
            text: '输入歌名、协议日期及 ISRC 编码（暂无可留空）。',
          },
          {
            label: '2. 添加所有合作者：',
            textBefore: '点击 ',
            highlight: '“添加合作者”',
            textAfter: '，将主唱、词曲作者及制作人全部列入。',
          },
          {
            label: '3. 自动均分比例：',
            textBefore: '若大家平分权益，点击 ',
            highlight: '“平均分配”',
            textAfter: ' 即可自动精确拆分为 100%。',
          },
        ],
        preview1Caption: '界面示例：合作者管理栏与 100% 实时校验',
        preview1Header: '02. 合作者名单与分成比例 (%)',
        preview1SplitBtn: '平均分配',
        preview1AddBtn: '添加合作者',
        preview1PubValid: '词曲版权总计：100.0%',
        preview1MasterInvalid: '母带版权总计：80.0%（必须等于 100%）',
        preview1HintPrefix: '比例无误时显示 ',
        preview1HintGreen: '绿色 (100.0%)',
        preview1HintMid: '，若未满或超出 100% 则显示 ',
        preview1HintRed: '红色警告',
        preview1HintSuffix: '。',
        step2Tag: 'STEP 02 · 发送确认或导出 PDF',
        step2Title: '复制文本发送至群聊确认，或打印签字存档',
        step2Intro: '右侧文档会实时同步更新，核对无误后可选择：',
        step2Bullets: [
          {
            label: '“复制发送给伙伴确认”按钮：',
            text: '生成整洁的文本摘要，直接粘贴至微信、LINE 或邮件请伙伴回复确认。',
          },
          {
            label: '“打印 / PDF”按钮：',
            text: '导出带水印与签名栏的正式书面协议，方便打印或保存为 PDF 留证。',
          },
        ],
        preview2Caption: '界面示例：右侧协议预览与导出按钮',
        preview2CopyBtn: '复制发送给伙伴确认',
        preview2PrintBtn: '打印 / PDF',
        preview2DocHeader: 'Music Split Sheet Agreement',
        preview2DocTitle: 'Midnight in Bangkok',
        preview2DocRow: 'KittiBeat (Producer)',
      },
      guideTips: {
        cards: [
          {
            title: 'Master Rights 与 Publishing Rights 的区别',
            body: 'Master（母带权）指已完成录音文件的版权，用于发行与流媒体分发；Publishing（词曲出版权）指歌词与旋律的版权，用于翻唱、现场演出及商业配乐授权收费。',
          },
          {
            title: 'In Perpetuity（永久有效）',
            body: '意味着对方可无限期终身使用您的作品、声音或形象。建议争取明确年限（如 3–7 年或仅限单次推广周期）。',
          },
          {
            title: 'Net-90 与 Kill Fee',
            body: 'Net-90 表示交付作品后需等 90 天才能收到款项（建议争取 Net-30）；Kill Fee 指项目启动后若甲方中途取消，须支付的补偿金。',
          },
          {
            title: 'Exclusivity（排他性/竞业限制）',
            body: '限制您在特定期间内与竞品合作或在其他平台发布作品。务必核实限制范围是否过宽及具体月数。',
          },
        ],
        disclaimer:
          '本应用生成的分析与分成文件旨在协助音乐人与创作者在谈判前做好准备。如涉及高金额或长期绑定合约，签署前仍建议咨询专业知识产权或娱乐法律师。',
      },
      bottomStrip: {
        title: '准备好审核您的下一份合约了吗？',
        subtitle: '立即上传 PDF 合约，或点击示例合约体验完整分析流程',
        splitBtn: '前往分成表工具',
        scanBtn: '立即扫描合约',
      },
      overviewCard: {
        eyebrow: '核心工具概览与四大审核维度',
        toolsTitle: '2 大核心工具',
        tool1Label: '合约扫描 (Contract Scanner)',
        tool1Summary: '标出红旗风险、0–10 评分，一键生成条款反制话术',
        tool2Label: '版权分成表 (Split Sheet)',
        tool2Summary: '校验 100% 词曲/母带分成、比对合约并导出图片或 PDF',
        pillarsTitle: '4 大审核支柱',
        pillars: [
          { code: '01', title: 'Fairness Score 0–10', summary: '对照行业公平标准快速评分' },
          { code: '02', title: 'Ownership & Rights', summary: '识别永久买断 Master 与词曲陷阱' },
          { code: '03', title: 'Money & Deductions', summary: '揭露隐性扣费、长账期与 Kill Fee' },
          { code: '04', title: 'Control & Lock-in', summary: '排查排他限制与单方面自动续约' },
        ],
      },
    },
    scanner: {
      eyebrow: [
        'Music Business & Creator Deal Strategist',
        '4-Pillar Risk Audit',
        'Ready-to-Send Counter Offer',
      ],
      heroTitle: '独立音乐人与创作者的合约防护盾',
      heroSubtitle:
        '上传合约 PDF 或粘贴收到的协议文本，系统将即刻剖析不利条款、版权陷阱与隐性扣费，并在您签字前为您草拟专业谈判邮件。',
      pillarsHeader: [
        '01. 公平度评分 (0-10)',
        '02. 版权与所有权',
        '03. 报酬与隐性扣费',
        '04. 控制权与绑定条款',
      ],
      guideButton: '使用指南',
      uploadLabel: '上传合约文件 (PDF 或 TXT)',
      maxFileSize: '最大 15 MB',
      pdfReadyPrefix: 'PDF 已就绪 · ',
      removeFileAria: '移除已上传文件',
      dropzoneTitle: '将合约 PDF 拖拽至此处，或点击选择文件',
      dropzoneSubtitle: '支持中文、英文与泰文 PDF 合约文件',
      errUnsupportedType: '仅支持上传 PDF (.pdf) 或文本文件 (.txt, .md)',
      errFileTooLarge: '文件大小超过 15 MB，请压缩文件或直接粘贴合约文本',
      errReadText: '无法读取文本文件',
      errReadPdf: '无法读取 PDF 文件',
      orSeparator: '或在下方粘贴合约文本',
      textareaLabel: '合约 / 协议正文 (Paste Contract Text)',
      goodSamplesBtn: '优质合约示例',
      badSamplesBtn: '风险合约示例',
      goodSamplesBanner: '优质合约示例 · 条款公平平衡（任选 1 份测试扫描）',
      badSamplesBanner: '风险合约示例 · 常见版权陷阱与霸王条款（任选 1 份测试扫描）',
      closeSamplesAria: '关闭示例合约列表',
      selectedSample: '已选择',
      useSample: '使用此示例',
      textareaPlaceholder:
        '在此粘贴唱片合约、制作人协议、词曲代理、发行协议或品牌赞助合作条款...',
      errorTitle: '无法完成合约扫描',
      analyzingBtn: '正在深度审查合约四大维度...',
      analyzeBtn: '立即扫描合约 (Analyze Contract)',
      pillarCards: [
        {
          title: '01. Ownership & Rights Trap',
          body: '精准识别隐蔽的 Work-for-Hire 雇佣条款及永久买断 (In Perpetuity) 母带/词曲陷阱。',
        },
        {
          title: '02. Money & Hidden Deductions',
          body: '揭露隐性管理费扣除、100% 交叉回本抵扣 (Recoupment)、Net-90 拖延账期与缺失 Kill Fee。',
        },
        {
          title: '03. Control & Lock-in Clauses',
          body: '排查过度宽泛的排他限制 (Exclusivity)、单方面自动续约及创作审批权丧失风险。',
        },
      ],
      privacyNote: '您的合约文件与文本仅在服务器实时分析，不会被持久化存储或保留。',
    },
    report: {
      topLabel: '合约分析报告',
      title: 'Deal Guardian Report',
      guideBtn: '报告阅读指南',
      newScanBtn: '扫描新合约',
      statusHighRisk: '高风险 / 条款严重不对等',
      statusMediumRisk: '中等风险 / 建议谈判修改',
      statusLowRisk: '符合行业公平标准 / 低风险',
      fairnessScoreLabel: '公平度评分 (Fairness Score)',
      pillarTitles: {
        ownership: 'Ownership & Rights (版权与所有权)',
        money: 'Money & Deductions (报酬与隐性扣费)',
        control: 'Control & Lock-in (控制权与绑定)',
      },
      redFlagsTitle: '严重风险条款 (Red Flags)',
      redFlagsCountPrefix: '发现 ',
      redFlagsCountSuffix: ' 处风险',
      redFlagsEmpty: '本合约未发现严重高风险陷阱条款。',
      clauseRefLabel: '条款引用：',
      artistImpactLabel: '对创作者的影响：',
      yellowFlagsTitle: '注意事项与模糊条款 (Yellow Flags)',
      yellowFlagsUnit: '项',
      counterTitle: '谈判反制策略 (Counter-Offer Strategy)',
      counterSubtitle: '签约前建议修改方向',
      currentTermLabel: '合约原条款',
      recommendedCounterLabel: '建议修改方案 (Counter-Offer)',
      rationaleLabel: '商业逻辑：',
      draftTitle: '谈判邮件草稿 (Negotiation Draft)',
      draftSubtitle: '可直接复制发送，或在下方文本框中按需微调主题与正文后再复制。',
      copiedBtn: '已复制 (Copied)',
      copyBtn: 'Copy Email',
      subjectLabel: '邮件主题 (Subject)',
      bodyLabel: '邮件正文 (Body)',
      draftEditHint: '点击 Copy Email 前，可直接在下方编辑歌名、比例或细节。',
      resetDraftBtn: '恢复原草稿',
      clauseCounterOffer: {
        triggerBtn: 'Counter-Offer / 反驳与修改建议',
        closeBtn: '收起反制文本',
        toneLabel: '选择谈判语气：',
        tones: {
          compromise: '温和折中',
          protective: '全面维权',
          master_publishing: '调整 Master & Publishing 比例',
        },
        aiRefineBtn: 'AI 润色文本',
        aiRefiningBtn: '正在润色...',
        copyBtn: '复制反制文本',
        copiedBtn: '已复制',
        hintText: '复制前可直接在下方文本框内微调人名、年限或百分比。',
      },
      verdictCard: {
        triggerBtn: '下载裁决卡',
        modalTitle: 'Deal Verdict Card',
        modalSubtitle: '高清社交分享卡片（仅展示评分摘要，绝不含任何合约隐私内容）',
        privacyNotice:
          '隐私优先：图片中仅显示 Fairness Score 评分、风险等级与风险条数，绝不会包含合约正文、文件名或签约方名称。',
        ratioLabel: '画幅比例',
        ratioPortrait: '1080 × 1350（竖版 / IG）',
        ratioSquare: '1080 × 1080（方形 1:1）',
        downloadBtn: '立即下载 PNG',
        generatingBtn: '正在生成卡片...',
        closeBtn: '关闭窗口',
        cardEyebrow: 'Deal Verdict Summary',
        cardScoreLabel: 'Fairness Score',
        cardRedFlags: 'Red Flags',
        cardYellowFlags: 'Yellow Flags',
        cardDisclaimer:
          '声明：本结果仅为谈判准备阶段的初步风险评估，不构成正式法律意见。',
        statusDescLow: '整体条款较为均衡，建议签字前再次核对细节日期与结算说明。',
        statusDescMedium: '存在若干需谈判修改的条款，建议先提出 Counter-Offer 后再行签署。',
        statusDescHigh: '检测到明显不对等或高风险条款，强烈建议修改核心权利条款后再考虑签署。',
        cardUrl: 'https://the-deal-guardian.ai.studio/',
      },
      executiveBar: {
        barAria: '合约评估悬浮摘要栏',
        fairnessLabel: 'Fairness',
        redLabel: 'Red Flags',
        yellowLabel: 'Yellow Flags',
        jumpToEmailBtn: '跳转谈判邮件',
      },
      sourceHighlight: {
        viewBtn: '查看合约原文',
        activeBtn: '正在高亮原文',
        sectionTitle: '合约原文内容 (Source Contract)',
        sectionSubtitle: '展示您输入的合约文本并高亮对应风险条款',
        clearBtn: '清除高亮',
        activeFlagPrefix: '当前定位条款：',
        matchedHint: '已在合约原文中定位并高亮对应条款片段。',
        approxHint: '已为您高亮最接近该风险描述的合约段落。',
        noMatchHint: '原文中未匹配到完全一致字样，请对照附近条款核对。',
        pdfOnlyNotice:
          '本次检测基于直接上传的 PDF 文件，暂无纯文本原文可用于自动滚动高亮（粘贴合约文本或上传 .TXT 文件时支持原文高亮）。',
        noTextNotice: '暂无可供显示的合约原文文本。',
      },
    },
    splitSheet: {
      eyebrow: [
        'Split Sheet Generator',
        'Publishing & Master Ownership',
        'Instant Collaborator Confirmation',
      ],
      title: '音乐版权分成表生成器 (Split Sheet Generator)',
      subtitle:
        '填写歌曲名称、所有合作者信息及词曲 Publishing / 母带 Master 分成比例，在发行前快速生成可核验的书面确认文件。',
      guideBtn: '使用指南',
      sec1Title: '01. 作品基本信息',
      songTitleLabel: '歌曲名称 (Track Title)',
      songTitlePlaceholder: '例如：Midnight in Bangkok',
      artistLabel: '主唱艺人 / 项目名称',
      artistPlaceholder: '艺人艺名或乐队名称',
      dateLabel: '协议签署日期',
      isrcLabel: 'ISRC 编码（选填）',
      isrcPlaceholder: '例如：CN-A01-26-00001',
      sec2Title: '02. 合作者名单与分成比例 (%)',
      splitEquallyBtn: '平均分配',
      addCollabBtn: '添加合作者',
      pubTotalLabel: 'Publishing 总计：',
      masterTotalLabel: 'Master 总计：',
      mustEqual100: '（必须等于 100%）',
      collabPrefix: '合作者 #',
      removeCollabAriaPrefix: '删除第 ',
      removeBtn: '删除',
      nameLabel: '姓名 / 艺名',
      namePlaceholder: '例如：KittiBeat',
      roleLabel: '分工角色 (Role)',
      contactLabel: '邮箱 / 联系方式或 IPI / PRO 编号（选填）',
      contactPlaceholder: '例如：kitti@studio.com 或微信号',
      pubSplitLabel: 'Publishing 分成 %（词曲版权）',
      masterSplitLabel: 'Master 分成 %（录音母带）',
      notesLabel: '补充约定条款',
      defaultNotes:
        '各方同意按照本文件所列比例分配版权权益，本文件可作为向版权集体管理组织 (PRO) 及数字音乐发行商确认分成之依据。',
      rolePresets: [
        'Vocalist (主唱)',
        'Producer/Beatmaker (制作人/编曲)',
        'Mix/Master (混音/母带)',
        'Lyricist (作词人)',
        'Composer / Melody (作曲人)',
        'Featured Artist (特邀合作艺人)',
      ],
      quickRolesLabel: '快捷添加常见角色 (Presets)：',
      quickRoleButtons: [
        { presetIndex: 0, label: '+ Vocalist' },
        { presetIndex: 1, label: '+ Producer/Beatmaker' },
        { presetIndex: 2, label: '+ Mix/Master' },
        { presetIndex: 3, label: '+ Lyricist' },
      ],
      smartPresetsLabel: '行业常用分成模板 (Smart Presets)：',
      smartPresetsHint: '一键将 Publishing 与 Master 比例自动锁定为 100%',
      smartPresets: {
        producer5050: 'Producer 50 / Artist 50',
        beatLease: 'Beat Lease (Producer 50 Pub / 0 Master)',
        producerPoints: '制作人版税 (50 Pub / 20 Master)',
        threeWayCollab: '三人合作分成 (40 / 40 / 20)',
      },
      resetFormBtn: '重置表单',
      checkContractBtn: '比对合约条款',
      checkingContractBtn: '正在比对合约...',
      contractCheck: {
        panelTitle: 'Split Sheet 与合约条款比对结果',
        sourcePrefix: '依据来源：',
        statusAligned: '与合约一致',
        statusWarning: '建议核实细节',
        statusConflict: '存在条款冲突',
        clauseLabel: '合约条款：',
        splitLabel: '分成表内容：',
        recommendLabel: '修改建议：',
        noContractTitle: '尚未加载合约内容',
        noContractDesc:
          '请先在下方粘贴主合约中的版权或版税条款以立即核验，或前往合约扫描器扫描完整 PDF。',
        pastePlaceholder: '在此粘贴合约中的 Master / Publishing / 版税分配条款...',
        runCheckNowBtn: '立即比对此文本',
        goToScannerBtn: '前往合约扫描器',
        closePanelAria: '关闭合约比对面板',
      },
      copiedSummaryBtn: '已复制分成摘要',
      copySummaryBtn: '复制文本摘要',
      overviewBtn: '查看概览',
      generatingOverviewBtn: '正在生成图片...',
      overviewModalTitle: '版权分成表概览（PNG 图片文件）',
      overviewModalSubtitle: '预览完整书面确认单并直接保存为高清图片文件',
      saveImageBtn: '保存图片 (PNG)',
      closeOverviewBtn: '关闭',
      printPdfBtn: '打印 / PDF',
      docAgreementHeader: 'Music Split Sheet Agreement',
      docFallbackSongTitle: '歌曲名称 (Track Title)',
      docArtistPrefix: '艺人：',
      docDatePrefix: '日期：',
      docTableCollab: '合作者 / 角色',
      docTablePub: 'Pub %',
      docTableMaster: 'Master %',
      docCollabFallbackPrefix: '合作者 #',
      docTotalLabel: '总计',
      docNotesHeader: '附加条款',
      docSignPrefix: '签名：',
      docSignFallbackPrefix: '合作者 #',
      summaryText: {
        header: '音乐版权分成协议摘要 (MUSIC SPLIT SHEET)',
        song: '歌曲名称 (Track Title)：',
        artist: '艺人 / 项目 (Artist)：',
        date: '约定日期 (Date)：',
        isrc: 'ISRC 编码：',
        colleaguesHeader: '合作者及分成比例详情：',
        role: '角色：',
        pub: 'Publishing（词曲版权）：',
        master: 'Master（录音母带）：',
        totalPub: 'Publishing 总计：',
        totalMaster: 'Master 总计：',
        notesHeader: '备注条款：',
        footerReply: '请回复本消息“确认以上分成比例”作为各方初步书面凭证。',
        footerBrand: '由 The Deal Guardian 生成',
        fallbackSong: '[未填写歌名]',
        fallbackArtist: '[未指定艺人]',
      },
    },
    royaltySimulator: {
      sectionTitle: '版税与预付款模拟器 (Royalty & Advance Simulator)',
      sectionSubtitle:
        '通过滑块或数字实时调整播放量、分成比例、预付款 (Advance) 与可抵扣成本，测算艺人实际到手净收益。',
      toggleOpenBtn: '打开版税与预付款模拟器',
      toggleCloseBtn: '收起模拟器',
      currencyLabel: '显示币种',
      rateLabel: '流媒体平均单次播放收益',
      rateUnitSuffix: '/ 次播放',
      presetsLabel: '快速场景参考：',
      presets: {
        majorTrap: '18% 合约（MV 与预付款抵扣）',
        fair5050: '对等 50/50 合作',
        indie85: '独立发行 85%',
      },
      streamsLabel: '预估播放量 (Streams)',
      shareLabel: '艺人分成比例 (%)',
      advanceLabel: '预付款 Advance（需从版税中抵扣）',
      expensesLabel: '可抵扣推广/制作费用 (Recoupable Expenses)',
      netPayoutTitle: '抵扣回本后实际可结算净版税 (Net Royalty Payout)',
      stillRecoupingBadge: '尚未抵扣回本 — 当前结算净版税为 0',
      recoupedReadyBadge: '已抵扣回本 — 开始产生实际结算收益',
      zeroPayoutNote:
        '按当前比例生成的版税尚未覆盖预付款与可抵扣费用，因此本期实际可结算版税仍为 0。',
      recoupProgressLabel: '成本抵扣回本进度',
      grossRevenueRow: '流媒体总流水收入 (100% Gross)',
      artistEarnedRow: '扣款前艺人应得毛版税',
      lessRecoupRow: '扣除：Advance 预付款 + 可抵扣费用',
      remainingDebtRow: '尚未回本余额 (Unrecouped Balance)',
      breakEvenRow: '预计回本所需最低播放量 (Break-Even)',
      streamsUnit: '次播放',
      unreachableLabel: '分成比例为 0% 时无法回本',
      rateDisclaimer:
        '仅供本地前端测算参考（参考汇率 1 USD ≈ 34 THB），实际结算受地区、平台及会员类型影响。',
    },
    localVault: {
      title: 'Local Vault · 本地扫描历史',
      subtitle: '在您的浏览器本地保存最近 5 次合约审查记录，便于随时回看或对比修订版差异。',
      privacyNote: '仅保存在本机浏览器的 localStorage 中，绝不上传至服务器。',
      toggleShowBtn: '查看扫描历史与版本对比',
      toggleHideBtn: '收起 Local Vault',
      emptyState: '本机暂无历史审查记录。完成下次合约分析后将自动保存于此。',
      savedCountSuffix: '条记录',
      activeLabel: '当前查看',
      openBtn: '打开报告',
      compareSelectBtn: '选择对比',
      compareSelectedBtn: '已选对比',
      compareWithActiveBtn: '与当前报告对比',
      deleteBtnAria: '从本地历史中删除该条记录',
      clearAllBtn: '清空历史记录',
      confirmClearBtn: '确认清空',
      cancelClearBtn: '取消',
      sourcePdf: 'PDF 文件',
      sourceText: '合约文本',
      scoreLabel: 'Fairness',
      redLabel: 'Red Flags',
      yellowLabel: 'Yellow Flags',
      compareCardTitle: '合约修订前后对比分析',
      compareCloseBtn: '关闭对比',
      olderDraftLabel: '早期版本 (Baseline)',
      newerDraftLabel: '较新版本 / 对比版本',
      scoreChangeLabel: 'Fairness Score 变化',
      redChangeLabel: '高风险 Red Flags 变化',
      yellowChangeLabel: '留意项 Yellow Flags 变化',
      resolvedRisksLabel: '已解决 / 消除的风险条款',
      persistingRisksLabel: '依然存在的风险条款',
      newRisksLabel: '新增出现的风险条款',
      noResolvedRisks: '这两版草稿之间暂未检测到已消除的旧风险。',
      noNewRisks: '未新增新的 Red Flag 风险。',
      pickTwoHint: '选择 2 条记录即可并排对比 Fairness Score 与风险点增减情况。',
    },
    donation: {
      triggerBtn: '支持 / 捐赠',
      modalEyebrow: 'Support The Deal Guardian',
      modalTitle: '支持应用持续开发',
      closeAria: '关闭捐赠窗口',
      thankYouTitle: '感谢您的捐赠与支持，很高兴为您服务！',
      thankYouSubtitle:
        '系统已收到您的转账凭证与信息，每一份支持都将帮助我们持续为独立音乐人与创作者打造免费工具。',
      thankYouEmojiAria: '双手合十感谢',
      sendAnotherBtn: '继续提交凭证',
      closeBtn: '关闭窗口',
      accountPrompt: '支持账号：SCB',
      copyAccount: '复制账号',
      copiedAccount: '已复制账号',
      donorNameLabel: '捐赠者姓名 / 昵称',
      donorNamePlaceholder: '请输入您的姓名、艺名或工作室名称...',
      amountLabel: '转账金额（泰铢 THB）',
      amountPlaceholder: '例如：99、199、500',
      slipLabel: '上传转账凭证 / 交易截图 (Transaction Slip)',
      slipReady: '凭证已上传，可点击提交',
      slipAlt: '转账凭证预览',
      removeSlipAria: '移除转账凭证图片',
      processingSlip: '正在处理图片...',
      uploadSlipPrompt: '点击上传转账凭证图片 (.jpg, .png)',
      submitBtn: '上传凭证并提交支持',
      submittingBtn: '正在提交...',
      errNameRequired: '请填写捐赠者姓名或昵称',
      errAmountInvalid: '请输入有效的转账金额（泰铢）',
      errSlipRequired: '请上传您的转账凭证 / 交易截图',
      errProcessImage: '无法处理该凭证图片',
      errSubmitFailed: '无法保存捐赠记录，请稍后再试',
    },
    chatbot: {
      panelAria: '应用使用助手',
      headerTitle: '使用指导助手',
      headerSubtitle: '随时咨询功能操作或合约术语解释',
      resetAria: '开启新对话',
      closeAria: '关闭聊天窗口',
      shortcutsLabel: '快捷入口：',
      shortcutScanner: '扫描合约',
      shortcutSplitSheet: '制作分成表',
      starterHeading: '常见问题（点击直接提问）：',
      starterQuestions: [
        '如何上传并扫描 PDF 合约？',
        '什么是 Split Sheet，分成比例怎么填？',
        '怎么看 Fairness Score 和 Red Flags？',
        'In Perpetuity 和 Net-90 是什么意思？',
      ],
      welcomeMessage:
        '您好！我是 The Deal Guardian 使用指导助手。\n您可以向我咨询如何扫描合约、如何填写 Split Sheet 分成表，或查询音乐与品牌合约中的常见专业术语。',
      typingLabel: '正在回复中...',
      inputPlaceholder: '请输入关于应用使用的问题...',
      sendAria: '发送问题',
      openAria: '打开使用助手对话',
      closeToggleAria: '关闭使用助手对话',
      toggleOpenLabel: '收起助手',
      toggleClosedLabel: '使用帮助',
      errGeneric: '暂时无法获取回复，请稍后重试。',
      errTimeout: '请求响应超时，请重新发送您的问题。',
      errNetwork: '无法连接至智能助手，请检查网络后重试。',
    },
    dashboard: {
      checkingAuth: '正在验证管理员权限...',
      loginEyebrow: 'Founder Analytics Access',
      loginTitle: '登录查看运营数据统计',
      loginDescPrefix: 'Analytics Dashboard 仅限创始人账号访问',
      loginDescSuffix: '，用于查看访问量、合约扫描统计、捐赠明细及配置 Google Analytics 4。',
      loginBtn: '登录',
      loginErrorFallback: 'Google 登录失败',
      deniedBadge: '无权访问管理后台',
      deniedTitle: '当前账号无权限查看统计数据',
      deniedDesc1: '您当前登录的邮箱为',
      deniedDesc2: '请切换至创始人账号以访问 Analytics Dashboard。',
      signOutBtn: '退出登录',
      headerEyebrow: 'The Deal Guardian Analytics',
      headerTitle: '使用统计与 Google Analytics 控制台',
      ranges: {
        today: '今日',
        '7d': '7 天',
        '30d': '30 天',
        all: '全部',
      },
      kpiVisitors: '独立访客 (Unique Visitors)',
      kpiPageViews: '页面浏览量 (Page Views)',
      kpiScans: '合约扫描次数 (Contract Scans)',
      kpiSplitSheets: 'Split Sheet 使用次数',
      kpiEmailCopiesPrefix: '已复制谈判邮件：',
      kpiEmailCopiesSuffix: ' 次',
      chartTitle: '近 7 日活跃趋势',
      legendVisitors: '访客',
      legendScans: '合约扫描',
      legendSplits: '分成表',
      gaTitle: '关联 Google Analytics 4 (GA4)',
      gaConnected: '已关联',
      gaNotSet: '未配置 ID',
      gaDescBefore: '填入您的 ',
      gaDescAfter:
        '，即可将 page_view、contract_scan 与 split_sheet 事件实时发送至您的 GA4 统计面板。',
      gaLabel: 'GA4 Measurement ID',
      gaSaveBtn: '保存 GA4 Measurement ID',
      gaSavingBtn: '保存中...',
      gaSavedMsgPrefix: '已成功关联 Google Analytics (',
      gaSavedMsgSuffix: ') 并永久保存',
      gaClearedMsg: '已清除 Google Analytics Measurement ID',
      gaErrorFallback: '无法保存 Google Analytics 配置',
      pageViewsBreakdown: '各页面浏览分布',
      timesUnit: '次',
      pageLabels: {
        home: '首页',
        scanner: '合约扫描',
        'split-sheet': 'Split Sheet',
        dashboard: '数据统计',
      },
      eventLabels: {
        page_view: '页面访问',
        contract_scan: '扫描合约',
        split_sheet_copy: '复制 Split Sheet',
        split_sheet_print: '打印/PDF Split Sheet',
        email_copy: '复制谈判邮件',
      },
      donationsTitle: '支持与捐赠明细 (SCB 4058454859)',
      donationsRestrictedPrefix: '此板块数据仅对创始人账号 (',
      donationsRestrictedSuffix: ') 可见',
      donationsTotalLabel: '累计总额：',
      donationsVerifiedLabel: '已核实：',
      donationsCountPrefix: '共 ',
      donationsCountSuffix: ' 笔',
      donationsKpiTotal: '所选时段捐赠总额',
      donationsKpiVerified: '已核实到账金额',
      donationsKpiVerifiedSub: '笔已核实',
      donationsKpiPending: '待核对转账凭证',
      donationsKpiPendingSub: '笔待核对',
      donationsEmptyTitle: '所选时间段内暂无捐赠凭证记录',
      donationsEmptySubtitle:
        '当用户通过左下角“支持 / 捐赠”提交转账凭证后，捐赠人、金额及凭证图片将实时显示于此。',
      colDate: '时间',
      colDonor: '捐赠人',
      colAmount: '金额',
      colStatus: '状态',
      colActions: '凭证 / 操作',
      statusVerified: '已核实',
      statusPending: '待核对',
      viewSlipBtn: '查看凭证',
      markPendingBtn: '设为待核对',
      markVerifiedBtn: '确认核实',
      confirmDeleteBtn: '确认删除',
      cancelBtn: '取消',
      deleteAria: '删除捐赠记录',
      activityTitle: '实时操作日志 (Live Activity Log)',
      activityShowingPrefix: '显示 ',
      activityShowingMid: ' / ',
      activityShowingSuffix: ' 条记录',
      activityEmptyTitle: '所选时间段内暂无活动记录',
      activityEmptySubtitle: '用户访问页面、扫描合约或制作分成表时将实时同步至此处。',
      colActivityTime: '时间',
      colActivityEvent: '事件',
      colActivityPage: '页面',
      colActivityDetail: '详情',
      colActivitySession: 'Session ID',
      slipModalTitlePrefix: '转账凭证 · ',
      closeSlipAria: '关闭凭证预览',
      slipAltPrefix: '来自的转账凭证 ',
      slipNotFound: '未找到有效的凭证图片',
      slipMarkPending: '标记为待核对',
      slipMarkVerified: '确认已收到转账',
      slipCloseBtn: '关闭',
      errUpdateStatus: '无法更新捐赠状态',
      errDeleteDonation: '无法删除捐赠记录',
      excludeSelfLabel: '排除本机统计：',
      excludeSelfOn: '开启',
      excludeSelfOff: '关闭',
      excludeSelfTitle:
        '开启后，即使退出管理员账号，本浏览器上的所有访问与操作也不会被计入统计数据。',
      sessionToolsLabel: '按 Session 清理测试数据：',
      sessionSelectPlaceholder: '从列表选择 Session ID...',
      thisBrowserTag: '本机',
      clearCurrentSessionBtn: '清空当前 Session',
      deleteSelectedSessionBtn: '删除整组 Session',
      confirmDeleteSessionPrefix: '确认删除 ',
      confirmDeleteSessionSuffix: ' 条',
      deletingSessionBtn: '删除中...',
      deleteRowAria: '删除此条活动记录',
      sessionClearedMsgPrefix: '已成功清除 ',
      sessionClearedMsgSuffix: ' 条 Session 测试记录',
      sessionEmptyMsg: '数据库中未找到该 Session 的活动记录',
      errDeleteSession: '无法删除该 Session 的活动记录',
    },
    preSignChecklist: {
      eyebrow: 'Pre-Sign Ready Check',
      title: '签约前最终确认清单',
      subtitle: '在正式签署合约或确认母带版权归属前，逐项核对以下 4 个核心安全要点。',
      progressLabel: '核查准备进度',
      readyLabel: '全部项目已核对完成',
      resetBtn: '重置勾选',
      completeBanner: '已完成 4/4 项核心核查 — 可放心进入最终签字前复核阶段。',
      items: [
        {
          id: 'term_renewal',
          title: '已核对合约期限、终止日期与续约条款',
          detail: '确认具备明确的到期时间，避免陷入永久有效（In Perpetuity）或单方面自动续约陷阱。',
        },
        {
          id: 'money_killfee',
          title: '已明确 Kill Fee、结算账期与费用扣除上限',
          detail: '约定清晰的付款周期（如 Net-30）、项目中途取消补偿金以及可扣除成本范围。',
        },
        {
          id: 'flags_counter',
          title: '已复查所有 Red / Yellow Flags 并准备好反制话术',
          detail: '确认每处高风险与注意条款均已备好具体的 Counter-Offer 修改方案。',
        },
        {
          id: 'split_contract',
          title: '已确认 Split Sheet 比例满 100% 且与合约条文一致',
          detail: '词曲 Publishing 与母带 Master 分成合计均为 100%，并与主合约条款无冲突。',
        },
      ],
    },
  },
};
