import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft, ArrowRight, AudioLines, Banknote, Check, CheckCheck, ChevronDown,
  CircleHelp, Clock3, Flower2, Headphones, Heart, Languages, MapPin,
  Mic, MicOff, Minus, Pause, Play, Plus, RotateCcw, Send, ShieldCheck,
  ShoppingBag, Sparkles, Star, Stethoscope, Sun, Volume2, VolumeX, X,
} from 'lucide-react'

type Language = 'en' | 'hi'
type Step = 'welcome' | 'purpose' | 'date' | 'language' | 'destination' | 'time' | 'pickup' | 'duration' | 'notes' | 'review' | 'match' | 'confirm' | 'track' | 'cancel-check' | 'rating' | 'done'
type Booking = {
  purpose: string
  date: string
  companionLanguage: string
  destination: string
  time: string
  pickup: string
  duration: number
  notes: string
  companionId: string
  status: string
  rating?: number
}
type Message = { id: number; role: 'assistant' | 'user'; text: string }
type Companion = { id: string; name: string; initials: string; color: string; languages: string[]; experience: string; rating: string; trips: number; note: string }

const COMPANIONS: Companion[] = [
  { id: 'meera', name: 'Meera Sharma', initials: 'MS', color: 'rose', languages: ['Hindi', 'English'], experience: '3 years accompanying seniors', rating: '4.9', trips: 128, note: 'Patient, warm, and a great listener' },
  { id: 'arjun', name: 'Arjun Mehta', initials: 'AM', color: 'sage', languages: ['Hindi', 'English'], experience: '2 years accompanying seniors', rating: '4.8', trips: 96, note: 'Thoughtful and easy to talk to' },
  { id: 'lakshmi', name: 'Lakshmi Rao', initials: 'LR', color: 'lilac', languages: ['Telugu', 'English'], experience: '4 years accompanying seniors', rating: '5.0', trips: 154, note: 'Calm, dependable, and kind' },
]
const PURPOSES = [
  { value: 'Bank', hi: 'बैंक', icon: Banknote },
  { value: 'Shopping', hi: 'खरीदारी', icon: ShoppingBag },
  { value: 'Medical', hi: 'डॉक्टर', icon: Stethoscope },
  { value: 'Religious visit', hi: 'धार्मिक जगह', icon: Flower2 },
  { value: 'Other', hi: 'कुछ और', icon: Sparkles },
]
const STATUS = ['Requested', 'Confirmed', 'Companion arrived', 'Outing in progress', 'Completed']
const initialBooking = (): Booking => ({ purpose: '', date: '', companionLanguage: '', destination: '', time: '', pickup: '', duration: 0, notes: '', companionId: '', status: 'Requested' })

const copy = {
  en: {
    badge: 'GO TOGETHER', greeting: 'A little company for the way there.', sub: 'A friendly companion for the places that matter to you.', start: 'Let’s plan a visit', mic: 'Tap to speak', type: 'Or type what you need…', send: 'Send', listening: 'Listening', processing: 'Thinking', speaking: 'Speaking', paused: 'Paused', ready: 'Ready when you are', welcome: 'Hello. Where would you like to go?', purpose: 'Where would you like to go?', date: 'What day would you like to go?', language: 'Which language would you like your companion to speak?', destination: 'Which place or branch should we visit?', time: 'What time should your companion meet you?', pickup: 'Where should your companion meet you?', duration: 'About how long will your outing take?', notes: 'Is there anything you would like your companion to keep in mind?', review: 'Here is what I have for your visit. Would you like to change anything?', match: 'Here are a few friendly companions. Who feels right for you?', confirm: 'Shall I confirm this demo booking?', statusQuestion: 'Your demo booking is', repeat: 'Repeat', back: 'Go back', pause: 'Pause', stop: 'Stop speaking', continue: 'Continue', summary: 'Your visit', demo: 'DEMO BOOKING', noPayment: 'No payment is collected. This is a demo.', illustrative: 'Illustrative rate', perHour: 'per hour', noteTitle: 'A note for your companion', control: 'Demo trip controls', help: 'You are always in control.', assisted: 'Support is non-medical. Companions offer company and practical help, not medical care.', skip: 'No special requests', edit: 'Change details', find: 'Meet companions', choose: 'Choose Meera', selected: 'Selected', confirmBooking: 'Confirm demo booking', cancel: 'Cancel booking', keep: 'Keep my booking', confirmCancel: 'Yes, cancel booking', arrived: 'Mark companion arrived', begin: 'Start outing', finish: 'Complete outing', ratePrompt: 'How did your outing feel?', thankYou: 'Thank you for sharing. We are glad you had company.', repeatHint: 'You can say “repeat”, “go back”, “pause”, or “stop speaking” any time.', typedFallback: 'You can retry, type, or choose one of the buttons below.', browserUnavailable: 'Voice recognition is not available here. You can type or use Wispr Flow dictation in the text box.', takeTime: 'Take your time. Press the microphone when you are ready.', noise: 'I didn’t catch that clearly. Let’s try just that part again.', twoFails: 'Still unclear? You can choose a button, type, or try somewhere quieter.', external: 'Wispr Flow can dictate into this box when available. This demo does not connect to a Wispr API.', saved: 'Your language and demo booking are saved on this device.', noResults: 'I could not find that detail in the demo information. You can ask about languages, experience, ratings, or cost.', confirmName: 'Tell me “yes, confirm” to create this demo booking, or “no” to keep editing.', cancellation: 'Would you like to cancel this demo booking?', change: 'Sure. Which detail would you like to change?', ratingOptional: 'You can skip this if you prefer.', sample: 'Sample profile', languages: 'Languages', experience: 'Experience', rating: 'Demo rating', estimated: 'Estimated total', dateLabel: 'DATE', timeLabel: 'TIME', pickupLabel: 'PICKUP', durationLabel: 'DURATION', placeLabel: 'GOING TO', languageLabel: 'COMPANION LANGUAGE', purposeLabel: 'OUTING', more: 'MORE', open: 'Open settings', restart: 'Plan another visit', arrivedPrompt: 'Your companion has arrived.', progressPrompt: 'Your outing is underway. I hope it is going well.', donePrompt: 'Your outing is marked complete.', noDetails: 'Not added yet', intro: 'A thoughtful person to go with you. You choose the destination, pace, and plan.', privacy: 'Your details stay on this device in this demo.', cancelTitle: 'Cancel this booking?', yes: 'Yes', no: 'No', selectedFor: 'Selected for your outing', perHourOnly: 'Estimated at ₹200 for each hour', ratingMade: 'Your rating is saved on this device.', support: 'Need help? Ask me anything about your booking.', repeated: 'Here is the last thing I said.', choosePurpose: 'Choose a visit type to get started.', chooseDate: 'For example, “tomorrow morning” or “30 November”.', askLanguage: 'You can say Hindi, English, Telugu, or “any language”.', demoLabel: 'This is a fictional companion profile for the prototype.', unknown: 'I’m not sure I understood. Could you tell me just that part again?', externalDetected: 'I heard', listeningOn: 'Tap to stop listening', mute: 'Mute voice', unmute: 'Turn voice on', statusAction: 'Update demo status', ratingSaved: 'Rating saved', clear: 'Start over', changeLanguage: 'Change language', flowTitle: 'LET’S GET YOU THERE', tripTitle: 'YOUR VISIT', peopleTitle: 'THOUGHTFUL COMPANIONS', statusTitle: 'YOUR VISIT, STEP BY STEP', how: 'HOW ARE YOU GETTING THERE?', voiceTitle: 'VOICE + TOUCH', beside: 'Voice and touch, side by side', disclaimer: 'Demo only · no real bookings or payments', pickAny: 'Any language is okay', rate: 'Rate your outing', things: 'A few details', bookingConfirmed: 'Your demo booking is confirmed.', cancelDone: 'Your demo booking was cancelled.', message: 'Tell us what you need', hours: 'hours', mins: 'minutes', notePlaceholder: 'Anything that would make your outing easier?', visitWith: 'Going with', tomorrow: 'Tomorrow', today: 'Today', noSpecial: 'No special assistance requested', completeLabel: 'COMPLETE', status: 'STATUS', live: 'VOICE ASSISTANT', source: 'Voice or type', tapCard: 'Tap a card to choose', incl: 'Demo profile · not a real screening', clickToStart: 'Press the microphone or type below', changesKept: 'I’ve kept your other details the same.', asked: 'I’ll ask one thing at a time.', confirmTime: 'Okay, {time}.', fallbackWarn: 'Speech features depend on the browser and device.',
  },
  hi: {
    badge: 'साथ चलें', greeting: 'रास्ते का एक प्यारा साथी।', sub: 'आपकी ज़रूरी जगहों के लिए एक दोस्ताना साथी।', start: 'चलें, योजना बनाएं', mic: 'बोलने के लिए दबाएँ', type: 'या अपनी ज़रूरत लिखें…', send: 'भेजें', listening: 'सुन रहा हूँ', processing: 'समझ रहा हूँ', speaking: 'बोल रहा हूँ', paused: 'रुका हुआ', ready: 'जब आप तैयार हों', welcome: 'नमस्ते। आप कहाँ जाना चाहेंगे?', purpose: 'आप कहाँ जाना चाहेंगे?', date: 'आप किस दिन जाना चाहेंगे?', language: 'आपके साथी को कौन-सी भाषा बोलनी चाहिए?', destination: 'किस जगह या शाखा पर जाना है?', time: 'आपका साथी कितने बजे मिले?', pickup: 'आपका साथी आपको कहाँ मिले?', duration: 'आपकी यात्रा में कितना समय लगेगा?', notes: 'साथी को आपके लिए क्या ध्यान रखना चाहिए?', review: 'आपकी यात्रा की जानकारी यह है। कुछ बदलना चाहेंगे?', match: 'ये साथी आपके साथ जा सकते हैं। आपको कौन पसंद है?', confirm: 'क्या मैं यह डेमो बुकिंग पक्की कर दूँ?', statusQuestion: 'आपकी डेमो बुकिंग है', repeat: 'दोहराएँ', back: 'पीछे जाएँ', pause: 'रोकें', stop: 'बोलना बंद करें', continue: 'जारी रखें', summary: 'आपकी यात्रा', demo: 'डेमो बुकिंग', noPayment: 'कोई भुगतान नहीं लिया जाएगा। यह एक डेमो है।', illustrative: 'उदाहरण शुल्क', perHour: 'हर घंटे', noteTitle: 'साथी के लिए एक बात', control: 'डेमो यात्रा नियंत्रण', help: 'चुनाव हमेशा आपका है।', assisted: 'यह चिकित्सा सेवा नहीं है। साथी साथ और व्यावहारिक मदद देते हैं।', skip: 'कोई खास बात नहीं', edit: 'जानकारी बदलें', find: 'साथी देखें', choose: 'मीरा चुनें', selected: 'चुना गया', confirmBooking: 'डेमो बुकिंग पक्की करें', cancel: 'बुकिंग रद्द करें', keep: 'बुकिंग रहने दें', confirmCancel: 'हाँ, बुकिंग रद्द करें', arrived: 'साथी आ गए', begin: 'यात्रा शुरू करें', finish: 'यात्रा पूरी करें', ratePrompt: 'आपकी यात्रा कैसी रही?', thankYou: 'साझा करने के लिए धन्यवाद।', repeatHint: 'कभी भी “दोहराएँ”, “पीछे जाएँ”, “रोकें” या “बोलना बंद करें” कहें।', typedFallback: 'फिर से कोशिश करें, लिखें या नीचे बटन चुनें।', browserUnavailable: 'इस ब्राउज़र में आवाज़ पहचान उपलब्ध नहीं है। आप लिख सकते हैं या Wispr Flow से डिक्टेशन दे सकते हैं।', takeTime: 'आराम से सोचें। तैयार हों तो माइक दबाएँ।', noise: 'मैं ठीक से नहीं सुन पाया। बस वही बात फिर कहें।', twoFails: 'चाहें तो बटन चुनें, लिखें या शांत जगह पर कोशिश करें।', external: 'अगर उपलब्ध हो तो Wispr Flow इस बॉक्स में लिख सकता है। यह डेमो Wispr API से नहीं जुड़ा है।', saved: 'आपकी भाषा और डेमो बुकिंग इसी डिवाइस पर सेव हैं।', noResults: 'यह जानकारी डेमो में नहीं मिली। आप भाषा, अनुभव, रेटिंग या शुल्क पूछ सकते हैं।', confirmName: 'डेमो बुकिंग के लिए “हाँ, पक्का करें” कहें, या जानकारी बदलें।', cancellation: 'क्या आप यह डेमो बुकिंग रद्द करना चाहते हैं?', change: 'ज़रूर। कौन-सी जानकारी बदलनी है?', ratingOptional: 'चाहें तो इसे छोड़ सकते हैं।', sample: 'नमूना प्रोफ़ाइल', languages: 'भाषाएँ', experience: 'अनुभव', rating: 'डेमो रेटिंग', estimated: 'अनुमानित कुल', dateLabel: 'तारीख', timeLabel: 'समय', pickupLabel: 'पिकअप', durationLabel: 'अवधि', placeLabel: 'जगह', languageLabel: 'साथी की भाषा', purposeLabel: 'यात्रा', more: 'और', open: 'सेटिंग खोलें', restart: 'नई यात्रा की योजना', arrivedPrompt: 'आपका साथी आ गया है।', progressPrompt: 'आपकी यात्रा शुरू हो गई है। आशा है सब अच्छा है।', donePrompt: 'आपकी यात्रा पूरी हो गई।', noDetails: 'अभी नहीं जोड़ा', intro: 'एक समझदार साथी। जगह और योजना का चुनाव आपका है।', privacy: 'इस डेमो में जानकारी इसी डिवाइस पर रहती है।', cancelTitle: 'यह बुकिंग रद्द करें?', yes: 'हाँ', no: 'नहीं', selectedFor: 'आपकी यात्रा के लिए चुना गया', perHourOnly: 'हर घंटे का उदाहरण शुल्क ₹200', ratingMade: 'आपकी रेटिंग इसी डिवाइस पर सेव है।', support: 'मदद चाहिए? अपनी बुकिंग के बारे में पूछें।', repeated: 'मैंने आखिरी बात फिर से कही है।', choosePurpose: 'शुरू करने के लिए यात्रा का प्रकार चुनें।', chooseDate: 'जैसे “कल सुबह” या “30 नवंबर”।', askLanguage: 'हिंदी, अंग्रेज़ी, तेलुगु या “कोई भी” कहें।', demoLabel: 'यह प्रोटोटाइप के लिए काल्पनिक साथी प्रोफ़ाइल है।', unknown: 'मैं ठीक से समझ नहीं पाया। कृपया वही बात फिर से कहें।', externalDetected: 'मैंने सुना', listeningOn: 'सुनना बंद करने के लिए दबाएँ', mute: 'आवाज़ बंद करें', unmute: 'आवाज़ चालू करें', statusAction: 'डेमो स्थिति बदलें', ratingSaved: 'रेटिंग सेव हुई', clear: 'फिर से शुरू करें', changeLanguage: 'भाषा बदलें', flowTitle: 'आइए, आपको वहाँ पहुँचाएँ', tripTitle: 'आपकी यात्रा', peopleTitle: 'आपके साथी', statusTitle: 'यात्रा की स्थिति', how: 'आप कैसे जा रहे हैं?', voiceTitle: 'आवाज़ और स्पर्श', beside: 'आवाज़ और स्पर्श, साथ-साथ', disclaimer: 'सिर्फ डेमो · असली बुकिंग या भुगतान नहीं', pickAny: 'कोई भी भाषा ठीक है', rate: 'यात्रा को रेट करें', things: 'कुछ ज़रूरी बातें', bookingConfirmed: 'आपकी डेमो बुकिंग पक्की है।', cancelDone: 'आपकी डेमो बुकिंग रद्द हो गई।', message: 'अपनी ज़रूरत बताएं', hours: 'घंटे', mins: 'मिनट', notePlaceholder: 'यात्रा को आसान बनाने के लिए कोई बात?', visitWith: 'साथ में', tomorrow: 'कल', today: 'आज', noSpecial: 'कोई खास मदद नहीं चाहिए', completeLabel: 'पूरी', status: 'स्थिति', live: 'आवाज़ सहायक', source: 'बोलें या लिखें', tapCard: 'चुनने के लिए कार्ड दबाएँ', incl: 'डेमो प्रोफ़ाइल · असली जाँच नहीं', clickToStart: 'माइक दबाएँ या नीचे लिखें', changesKept: 'बाकी जानकारी वैसी ही रखी है।', asked: 'मैं एक बार में एक बात पूछूँगा।', confirmTime: 'ठीक है, {time}।', fallbackWarn: 'आवाज़ की सुविधा ब्राउज़र और डिवाइस पर निर्भर है।',
  },
}

function indiaDate(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date)
  const get = (type: string) => parts.find(p => p.type === type)?.value ?? ''
  return `${get('year')}-${get('month')}-${get('day')}`
}
function dateFromWords(text: string) {
  const lower = text.toLowerCase()
  const base = new Date(`${indiaDate()}T12:00:00+05:30`)
  if (/\bday after tomorrow\b|परसों/.test(lower)) {
    base.setUTCDate(base.getUTCDate() + 2)
    return base.toISOString().slice(0, 10)
  }
  if (/\btomorrow\b|\bkal\b|कल/.test(lower)) {
    base.setUTCDate(base.getUTCDate() + 1)
    return base.toISOString().slice(0, 10)
  }
  if (/\btoday\b|आज/.test(lower)) return indiaDate()
  if (!/\btoday\b|आज/.test(lower)) {
    const iso = lower.match(/\b(20\d\d-\d\d-\d\d)\b/)
    if (iso) return iso[1]
    const dmy = lower.match(/\b(\d{1,2})[\/ -](\d{1,2})(?:[\/ -](\d{2,4}))?\b/)
    if (dmy) {
      const year = dmy[3] ? Number(dmy[3].length === 2 ? `20${dmy[3]}` : dmy[3]) : Number(indiaDate().slice(0, 4))
      const month = Number(dmy[2])
      const day = Number(dmy[1])
      return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    }
    const months: Record<string, string> = { january: '01', jan: '01', february: '02', feb: '02', march: '03', mar: '03', april: '04', apr: '04', may: '05', june: '06', jun: '06', july: '07', jul: '07', august: '08', aug: '08', september: '09', sep: '09', october: '10', oct: '10', november: '11', nov: '11', december: '12', dec: '12' }
    for (const [monthName, month] of Object.entries(months)) {
      const match = lower.match(new RegExp(`\\b(\\d{1,2})\\s+${monthName}\\b`))
      if (match) return `${indiaDate().slice(0, 4)}-${month}-${String(Number(match[1])).padStart(2, '0')}`
    }
  }
  return ''
}
function prettyDate(value: string, lang: Language) {
  if (!value) return ''
  return new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${value}T12:00:00+05:30`))
}
function purposeOf(text: string) {
  const t = text.toLowerCase()
  if (/bank|बैंक/.test(t)) return 'Bank'
  if (/shop|market|shopping|खरीद|बाज़ार|बाजार/.test(t)) return 'Shopping'
  if (/doctor|medical|clinic|hospital|दवा|डॉक्टर|अस्पताल/.test(t)) return 'Medical'
  if (/temple|church|mosque|gurudwara|religious|मंदिर|गुरुद्वारा|मस्जिद/.test(t)) return 'Religious visit'
  return ''
}
function companionLanguageOf(text: string) {
  const t = text.toLowerCase()
  if (/\b(hindi|हिंदी|हिन्दी)\b/.test(t)) return 'Hindi'
  if (/\b(telugu|तेलुगु)\b/.test(t)) return 'Telugu'
  if (/\b(english|अंग्रेज़ी|अंग्रेजी)\b/.test(t)) return 'English'
  if (/\b(any|either|कोई भी|कोई भाषा)\b/.test(t)) return 'Any'
  return ''
}
function timeOf(text: string) {
  const t = text.toLowerCase().replace(/\b(oh|o'clock)\b/g, '')
  const numWords: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, ek: 1, do: 2, teen: 3, char: 4, chaar: 4, paanch: 5, panch: 5, chhe: 6, saat: 7, aath: 8, nau: 9, das: 10, gyarah: 11, baarah: 12 }
  const hindiNums: Record<string, number> = { 'एक': 1, 'दो': 2, 'तीन': 3, 'चार': 4, 'पाँच': 5, 'छह': 6, 'सात': 7, 'आठ': 8, 'नौ': 9, 'दस': 10, 'ग्यारह': 11, 'बारह': 12 }
  const digits = [...t.matchAll(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/g)].at(-1)
  let hour = 0, minute = '00', ampm = ''
  if (digits) { hour = Number(digits[1]); minute = digits[2] ?? '00'; ampm = digits[3] ?? '' }
  else {
    const englishWords = [...t.matchAll(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|ek|do|teen|char|chaar|paanch|panch|chhe|saat|aath|nau|das|gyarah|baarah)\b/g)]
    const hindiWords = Object.keys(hindiNums).flatMap(word => [...t.matchAll(new RegExp(word, 'g'))].map(match => ({ word, index: match.index ?? 0 }))).sort((a, b) => a.index - b.index)
    const english = englishWords.at(-1)
    const hindi = hindiWords.at(-1)
    if (english && (!hindi || (english.index ?? 0) > hindi.index)) hour = numWords[english[0]]
    else if (hindi) hour = hindiNums[hindi.word]
    const minMatch = t.match(/(\d{1,2})\s*(?:minute|min|मिनट)/)
    if (minMatch) minute = String(Number(minMatch[1])).padStart(2, '0')
  }
  if (!hour || hour > 23) return ''
  if (ampm === 'pm' && hour < 12) hour += 12
  if (ampm === 'am' && hour === 12) hour = 0
  if (!ampm && /\b(pm|evening|afternoon|shaam|dopahar)\b|शाम|दोपहर/.test(t) && hour < 12) hour += 12
  if (!ampm && /\b(am|morning|subah)\b|सुबह/.test(t) && hour === 12) hour = 0
  return `${String(hour).padStart(2, '0')}:${minute}`
}
function displayTime(value: string, lang: Language) {
  if (!value) return ''
  const [hour, minute] = value.split(':').map(Number)
  const d = new Date(`2000-01-01T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00+05:30`)
  return new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' }).format(d)
}
function missingStep(b: Booking): Step {
  if (!b.purpose) return 'purpose'
  if (!b.date) return 'date'
  if (!b.companionLanguage) return 'language'
  if (!b.destination) return 'destination'
  if (!b.time) return 'time'
  if (!b.pickup) return 'pickup'
  if (!b.duration) return 'duration'
  if (!b.notes) return 'notes'
  return 'review'
}
function localizedPurpose(value: string, lang: Language) {
  if (lang === 'en') return value
  return ({ Bank: 'बैंक', Shopping: 'खरीदारी', Medical: 'डॉक्टर', 'Religious visit': 'धार्मिक जगह', Other: 'कुछ और' } as Record<string, string>)[value] ?? value
}
function localizedLanguage(value: string, lang: Language) {
  if (lang === 'en') return value
  return ({ Hindi: 'हिंदी', English: 'अंग्रेज़ी', Telugu: 'तेलुगु', Any: 'कोई भी' } as Record<string, string>)[value] ?? value
}
function localizedStatus(value: string, lang: Language) {
  if (lang === 'en') return value
  return ({ Requested: 'अनुरोध भेजा', Confirmed: 'पक्की', 'Companion arrived': 'साथी आ गए', 'Outing in progress': 'यात्रा जारी', Completed: 'पूरी हुई' } as Record<string, string>)[value] ?? value
}
function localizedExperience(person: Companion, lang: Language) {
  return lang === 'hi' ? `${person.experience.startsWith('3') ? '3' : person.experience.startsWith('2') ? '2' : person.experience.startsWith('4') ? '4' : ''} साल का अनुभव` : person.experience
}
function localizedNote(person: Companion, lang: Language) {
  if (lang === 'en') return person.note
  return ({ 'Patient, warm, and a great listener': 'धैर्यवान और ध्यान से सुनने वाली', 'Thoughtful and easy to talk to': 'समझदार और सहज साथी', 'Calm, dependable, and kind': 'शांत, भरोसेमंद और दयालु' } as Record<string, string>)[person.note] ?? person.note
}
function getSpeechRecognition() {
  return (window as Window & { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any }).SpeechRecognition
    || (window as Window & { webkitSpeechRecognition?: new () => any }).webkitSpeechRecognition
}

export default function App() {
  const [lang, setLang] = useState<Language>(() => (localStorage.getItem('accompany-language') as Language) || 'en')
  const t = copy[lang]
  const [step, setStep] = useState<Step>(() => (localStorage.getItem('accompany-step') as Step) || 'welcome')
  const [booking, setBooking] = useState<Booking>(() => {
    try { return JSON.parse(localStorage.getItem('accompany-booking') || 'null') ?? initialBooking() } catch { return initialBooking() }
  })
  const [messages, setMessages] = useState<Message[]>([{ id: 1, role: 'assistant', text: copy[lang].welcome }])
  const [text, setText] = useState('')
  const [status, setStatus] = useState<'ready' | 'listening' | 'processing' | 'speaking' | 'paused'>('ready')
  const [voiceOn, setVoiceOn] = useState(true)
  const [recognitionAvailable, setRecognitionAvailable] = useState(true)
  const [failures, setFailures] = useState(0)
  const [showSettings, setShowSettings] = useState(false)
  const [cancelAsked, setCancelAsked] = useState(false)
  const recognition = useRef<any>(null)
  const transcriptRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const messageId = useRef(2)
  const silenceTimer = useRef<number | undefined>(undefined)

  useEffect(() => { localStorage.setItem('accompany-language', lang); document.documentElement.lang = lang }, [lang])
  useEffect(() => { localStorage.setItem('accompany-booking', JSON.stringify(booking)) }, [booking])
  useEffect(() => { localStorage.setItem('accompany-step', step) }, [step])
  useEffect(() => { transcriptRef.current?.scrollTo({ top: transcriptRef.current.scrollHeight, behavior: 'smooth' }) }, [messages])
  useEffect(() => () => { window.clearTimeout(silenceTimer.current); recognition.current?.stop?.(); window.speechSynthesis?.cancel() }, [])

  const speak = (line: string) => {
    if (!voiceOn || !('speechSynthesis' in window)) return
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(line)
    utterance.lang = lang === 'hi' ? 'hi-IN' : 'en-IN'
    utterance.rate = 0.9
    utterance.onstart = () => setStatus('speaking')
    utterance.onend = () => setStatus('ready')
    utterance.onerror = () => setStatus('ready')
    window.speechSynthesis.speak(utterance)
  }
  const say = (line: string, role: 'assistant' | 'user' = 'assistant') => {
    setMessages(items => [...items, { id: messageId.current++, role, text: line }])
    if (role === 'assistant') speak(line)
  }
  const promptFor = (next: Step) => {
    const prompts: Partial<Record<Step, string>> = { purpose: t.purpose, date: t.date, language: t.language, destination: t.destination, time: t.time, pickup: t.pickup, duration: t.duration, notes: t.notes, review: t.review, match: t.match, confirm: t.confirm, 'cancel-check': t.cancellation }
    return prompts[next] ?? t.welcome
  }
  const setStepAndAsk = (next: Step, line = promptFor(next)) => { setStep(next); say(line) }
  const begin = () => { if (step !== 'welcome') return; setStepAndAsk('purpose') }
  const resetDemo = () => { setBooking(initialBooking()); setStep('welcome'); setMessages([{ id: messageId.current++, role: 'assistant', text: t.welcome }]); setFailures(0) }
  const startNewVisit = () => {
    localStorage.removeItem('accompany-booking')
    localStorage.removeItem('accompany-step')
    setBooking(initialBooking())
    setMessages([])
    setFailures(0)
    setStep('purpose')
    say(t.purpose)
  }
  const changeLang = (value: Language) => {
    setLang(value)
    const greeting = copy[value].welcome
    setMessages(items => [...items, { id: messageId.current++, role: 'assistant', text: greeting }])
    speak(greeting)
  }

  function handleCommand(raw: string): boolean {
    const s = raw.trim().toLowerCase()
    if (/new demo|new booking|another visit|plan another|start over|नई यात्रा|नई बुकिंग|फिर से शुरू/.test(s)) { startNewVisit(); return true }
    if (/(change|switch|speak|बदल|बोलें).*(language|हिंदी|हिन्दी|english|अंग्रेज़ी|अंग्रेजी)|^(हिंदी में|हिन्दी में|speak hindi|speak english)$/.test(s)) {
      const nextLanguage: Language = /hindi|हिंदी|हिन्दी/.test(s) ? 'hi' : /english|अंग्रेज़ी|अंग्रेजी/.test(s) ? 'en' : lang
      if (nextLanguage !== lang) { changeLang(nextLanguage); setStatus('ready') }
      return true
    }
    if (/^(repeat|say that again|दोहराओ|दोहराएँ|फिर से कहें)$/.test(s)) { const last = [...messages].reverse().find(m => m.role === 'assistant')?.text ?? t.welcome; speak(last); return true }
    if (/^(stop speaking|stop|बस|बोलना बंद|चुप)$/.test(s)) { window.speechSynthesis?.cancel(); setStatus('ready'); return true }
    if (/^(pause|रुको|रुकें)$/.test(s)) { window.speechSynthesis?.pause(); recognition.current?.stop?.(); setStatus('paused'); return true }
    if (/^(go back|back|पीछे|वापस)$/.test(s)) { const prior: Step[] = ['purpose', 'date', 'language', 'destination', 'time', 'pickup', 'duration', 'notes', 'review', 'match']; const i = prior.indexOf(step); if (i > 0) setStepAndAsk(prior[i - 1]); else say(t.unknown); return true }
    if (/^(continue|resume|जारी रखें|फिर से शुरू)$/.test(s)) { setStatus('ready'); speak(promptFor(step)); return true }
    if (/status|where are we|स्थिति|कहाँ पहुँचे/.test(s) && booking.companionId) { const line = `${t.statusQuestion}: ${booking.status}.`; say(line); return true }
    if (step === 'track' && booking.companionId && purposeOf(s)) {
      const next: Booking = { ...initialBooking(), purpose: purposeOf(s), date: dateFromWords(s), companionLanguage: companionLanguageOf(s), time: timeOf(s) }
      setBooking(next)
      setStepAndAsk(missingStep(next))
      return true
    }
    if (/cancel|रद्द/.test(s) && booking.companionId && step !== 'cancel-check') { setStepAndAsk('cancel-check'); return true }
    if (step === 'cancel-check') {
      if (/\byes\b|confirm|हाँ|हां|जी/.test(s)) { setBooking(initialBooking()); setStep('welcome'); say(t.cancelDone) }
      else if (/\bno\b|नहीं/.test(s)) { setStep('track'); say(t.keep) }
      else say(t.cancellation)
      return true
    }
    if (step === 'confirm') {
      if (/\byes\b|confirm|पक्का|हाँ|हां|जी/.test(s)) { setBooking(b => ({ ...b, status: 'Confirmed' })); setStep('track'); say(t.bookingConfirmed) }
      else if (/\bno\b|change|नहीं|बदल/.test(s)) { setStepAndAsk('review', t.change) }
      else say(t.confirmName)
      return true
    }
    if (step === 'rating') {
      const rating = Number(s.match(/[1-5]/)?.[0])
      if (rating) { setBooking(b => ({ ...b, rating })); setStep('done'); say(t.thankYou) }
      else if (/skip|छोड़|नहीं/.test(s)) setStep('done')
      else say(t.ratePrompt)
      return true
    }
    if (step === 'review') {
      if (/find|companions|meet|देखें|साथी/.test(s)) { setStepAndAsk('match'); return true }
      if (/change|edit|बदल/.test(s)) { say(t.change); return true }
    }
    if (step === 'match') {
      const target = COMPANIONS.find(c => s.includes(c.name.toLowerCase().split(' ')[0]) || s.includes(c.id))
      if (target) { setBooking(b => ({ ...b, companionId: target.id })); setStep('confirm'); say(`${target.name}. ${t.confirm}`); return true }
      if (/how much|cost|price|कितना|शुल्क/.test(s)) { say(lang === 'hi' ? `दो घंटे का अनुमानित शुल्क चार सौ रुपये है। ${t.confirm}` : 'Two hours are an estimated four hundred rupees.'); return true }
      if (/who speaks hindi|कौन हिंदी/.test(s)) { say(lang === 'hi' ? 'मीरा शर्मा और अर्जुन मेहता हिंदी और अंग्रेज़ी बोलते हैं।' : 'Meera Sharma and Arjun Mehta speak Hindi and English.'); return true }
      if (/second|दूसरे/.test(s)) { say(lang === 'hi' ? 'अर्जुन मेहता हिंदी और अंग्रेज़ी बोलते हैं। उन्हें दो साल का अनुभव है।' : 'Arjun Mehta speaks Hindi and English and has two years of experience.'); return true }
      if (/who|कौन|tell me|बताइए/.test(s)) { const found = COMPANIONS.filter(c => c.languages.some(l => s.includes(l.toLowerCase()))); if (found.length) { say(found.map(c => lang === 'hi' ? `${c.name}: ${c.languages.map(l => localizedLanguage(l, lang)).join(', ')}; ${localizedExperience(c, lang)}; डेमो रेटिंग ${c.rating}.` : `${c.name}: ${c.languages.join(', ')}; ${c.experience}; demo rating ${c.rating}.`).join(' ')); return true } }
    }
    return false
  }

  function submit(raw = text) {
    const value = raw.trim()
    if (!value) return
    setText(''); setStatus('processing'); setFailures(0); say(value, 'user')
    if (handleCommand(value)) { setStatus('ready'); return }
    const foundPurpose = purposeOf(value)
    const date = dateFromWords(value)
    const parsedTime = timeOf(value)
    const parsedLanguage = companionLanguageOf(value)
    const isCorrection = /not|instead|rather|नहीं|बल्कि/.test(value.toLowerCase()) && parsedTime && booking.time
    if (isCorrection) {
      const next = { ...booking, time: parsedTime }
      setBooking(next); setStep('review');
      const ack = t.confirmTime.replace('{time}', displayTime(parsedTime, lang))
      say(`${ack} ${t.changesKept} ${t.review}`); return
    }
    if (step === 'welcome') { processForStep(value, 'purpose'); return }
    if (step === 'purpose') {
      if (foundPurpose || PURPOSES.some(p => value.toLowerCase() === p.value.toLowerCase() || value === p.hi)) {
        const p = foundPurpose || PURPOSES.find(p => value.toLowerCase() === p.value.toLowerCase() || value === p.hi)?.value || 'Other'
        const next = { ...booking, purpose: p, ...(date ? { date } : {}), ...(parsedLanguage ? { companionLanguage: parsedLanguage } : {}), ...(parsedTime ? { time: parsedTime } : {}) }
        setBooking(next); const following = missingStep(next); setStepAndAsk(following); return
      }
    }
    if (step === 'date' && date) { const next = { ...booking, date }; setBooking(next); setStepAndAsk(missingStep(next)); return }
    if (step === 'language' && parsedLanguage) { const next = { ...booking, companionLanguage: parsedLanguage }; setBooking(next); setStepAndAsk(missingStep(next)); return }
    if (step === 'destination') {
      const extracted = value.replace(/^(it is|it's|the|at|to|for|यह|है|जाना है|में)\s*/i, '').trim()
      if (extracted.length > 1) { const next = { ...booking, destination: extracted }; setBooking(next); setStepAndAsk(missingStep(next)); return }
    }
    if (step === 'time' && parsedTime) { const next = { ...booking, time: parsedTime }; setBooking(next); setStepAndAsk(missingStep(next)); return }
    if (step === 'pickup' && value.length > 2) { const next = { ...booking, pickup: value }; setBooking(next); setStepAndAsk(missingStep(next)); return }
    if (step === 'duration') {
      const duration = Number(value.match(/\d+(?:\.\d+)?/)?.[0]) || (/(one|एक)/i.test(value) ? 1 : 0) || (/(two|दो)/i.test(value) ? 2 : 0) || (/(three|तीन)/i.test(value) ? 3 : 0)
      if (duration > 0) { const next = { ...booking, duration }; setBooking(next); setStepAndAsk(missingStep(next)); return }
    }
    if (step === 'notes') { const next = { ...booking, notes: /no|none|nothing|नहीं|कुछ नहीं/i.test(value) ? t.noSpecial : value }; setBooking(next); setStepAndAsk('review'); return }
    if (step === 'review' && (/yes|looks good|ठीक|हाँ|हां/i.test(value))) { setStepAndAsk('match'); return }
    if (step === 'review' && /date|time|तारीख|समय/.test(value.toLowerCase())) { const target: Step = /date|तारीख/.test(value.toLowerCase()) ? 'date' : 'time'; setStepAndAsk(target); return }
    setFailures(n => n + 1)
    say(failures >= 1 ? `${t.unknown} ${t.twoFails}` : `${t.noise} ${promptFor(step)}`)
    setStatus('ready')
  }
  function processForStep(value: string, current: Step) {
    const p = purposeOf(value)
    if (!p) { say(t.purpose); return }
    const next = { ...booking, purpose: p, date: dateFromWords(value), companionLanguage: companionLanguageOf(value), time: timeOf(value) }
    setBooking(next); setStepAndAsk(missingStep(next))
  }
  function startListening() {
    if (status === 'listening') { recognition.current?.stop?.(); return }
    const Recognition = getSpeechRecognition()
    if (!Recognition) { setRecognitionAvailable(false); say(t.browserUnavailable); return }
    window.speechSynthesis?.cancel()
    const instance = new Recognition()
    recognition.current = instance
    instance.lang = lang === 'hi' ? 'hi-IN' : 'en-IN'
    instance.interimResults = true
    instance.continuous = false
    let finalTranscript = ''
    instance.onstart = () => { setStatus('listening'); window.clearTimeout(silenceTimer.current); silenceTimer.current = window.setTimeout(() => { instance.stop(); say(t.takeTime) }, 8000) }
    instance.onresult = (event: any) => {
      window.clearTimeout(silenceTimer.current)
      let interim = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        if (result.isFinal) finalTranscript += result[0].transcript
        else interim += result[0].transcript
      }
      if (interim) setText(interim)
    }
    instance.onerror = (event: any) => { setStatus('ready'); if (event.error !== 'aborted') { setFailures(n => n + 1); say(failures > 0 ? t.twoFails : t.noise) } }
    instance.onend = () => { setStatus('ready'); window.clearTimeout(silenceTimer.current); if (finalTranscript.trim()) submit(finalTranscript.trim()) }
    try { instance.start() } catch { setStatus('ready'); say(t.browserUnavailable) }
  }

  const selected = COMPANIONS.find(c => c.id === booking.companionId)
  const matches = [...COMPANIONS].sort((a, b) => Number(b.languages.includes(booking.companionLanguage)) - Number(a.languages.includes(booking.companionLanguage)))
  const estimated = booking.duration * 200
  const progressIndex = Math.max(0, STATUS.indexOf(booking.status))
  const updateStatus = (next: string, nextStep: Step, line: string) => { setBooking(b => ({ ...b, status: next })); setStep(nextStep); say(line) }
  const stepLabel = step === 'welcome' ? '01' : String(Math.min(12, ['purpose', 'date', 'language', 'destination', 'time', 'pickup', 'duration', 'notes', 'review', 'match', 'confirm', 'track'].indexOf(step) + 1)).padStart(2, '0')
  const statusLabel = status === 'listening' ? t.listening : status === 'processing' ? t.processing : status === 'speaking' ? t.speaking : status === 'paused' ? t.paused : t.ready

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Accompany home"><span className="brand-mark"><Heart size={17} fill="currentColor" /></span><span>accompany<span className="brand-dot">.</span></span></a>
        <div className="top-actions">
          <span className="trust-note"><ShieldCheck size={15} /> {t.help}</span>
          <div className="lang-switch" role="group" aria-label={t.changeLanguage}>
            <button className={lang === 'en' ? 'active' : ''} onClick={() => changeLang('en')} aria-pressed={lang === 'en'}>EN</button>
            <button className={lang === 'hi' ? 'active' : ''} onClick={() => changeLang('hi')} aria-pressed={lang === 'hi'}>हिन्दी</button>
          </div>
          <button className="icon-button settings-button" onClick={() => setShowSettings(true)} aria-label={t.open}><CircleHelp size={19} /></button>
        </div>
      </header>

      <main id="top" className="main-grid">
        <section className="left-column">
          <div className="hero-card">
            <div className="hero-art" aria-hidden="true">
              <div className="sun-disc"><Sun size={23} /></div>
              <div className="art-path"></div>
              <div className="art-figure figure-one"><span></span><i></i><b></b></div>
              <div className="art-figure figure-two"><span></span><i></i><b></b></div>
              <div className="art-leaf leaf-one">✦</div><div className="art-leaf leaf-two">✿</div>
              <div className="art-caption">a good day, together</div>
            </div>
            <div className="hero-copy">
              <div className="eyebrow"><span className="eyebrow-dot"></span>{t.badge}</div>
              <h1>{t.greeting}</h1>
              <p>{t.sub}</p>
              {step === 'welcome' && <button className="primary-button hero-start" onClick={begin}>{t.start}<ArrowRight size={17} /></button>}
              <div className="hero-foot"><ShieldCheck size={15} /> {t.privacy}</div>
            </div>
          </div>

          <div className="booking-panel">
            <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-dot muted"></span>{t.tripTitle}</div><h2>{t.flowTitle}</h2></div><div className="step-count">{stepLabel} <span>/ 12</span></div></div>
            <div className="trip-summary">
              <div className="summary-row"><div className="summary-icon"><MapPin size={17} /></div><div><label>{t.placeLabel}</label><strong>{booking.destination || t.noDetails}</strong><small>{localizedPurpose(booking.purpose, lang) || t.purposeLabel}</small></div><span className="summary-status">{booking.destination ? <Check size={14} /> : <span className="empty-dot" />}</span></div>
              <div className="summary-divider"></div>
              <div className="summary-two">
                <div className="summary-row compact"><div className="summary-icon pale"><Clock3 size={16} /></div><div><label>{t.dateLabel} · {t.timeLabel}</label><strong>{booking.date ? prettyDate(booking.date, lang) : t.noDetails}</strong><small>{booking.time ? displayTime(booking.time, lang) : ''}</small></div></div>
                <div className="summary-row compact"><div className="summary-icon pale"><Languages size={16} /></div><div><label>{t.languageLabel}</label><strong>{localizedLanguage(booking.companionLanguage, lang) || t.noDetails}</strong><small>{booking.duration ? `${booking.duration} ${t.hours}` : ''}</small></div></div>
              </div>
              {booking.pickup && <div className="pickup-line"><MapPin size={13} /> Meet at {booking.pickup}</div>}
            </div>
            <div className="safe-note"><ShieldCheck size={17} /><span>{t.assisted}</span></div>
          </div>

          {(step === 'review' || step === 'match' || step === 'confirm' || step === 'track' || step === 'cancel-check' || step === 'rating' || step === 'done') && (
            <div className="stage-panel">
              <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-dot"></span>{step === 'match' ? t.peopleTitle : t.statusTitle}</div><h2>{step === 'match' ? t.match : step === 'review' ? t.review : t.statusTitle}</h2></div></div>
              {step === 'review' && <><div className="review-grid">{[[t.purposeLabel, localizedPurpose(booking.purpose, lang)], [t.placeLabel, booking.destination], [t.dateLabel, prettyDate(booking.date, lang)], [t.timeLabel, displayTime(booking.time, lang)], [t.pickupLabel, booking.pickup], [t.durationLabel, `${booking.duration} ${t.hours}`], [t.languageLabel, localizedLanguage(booking.companionLanguage, lang)], [t.noteTitle, booking.notes]].map(([label, value]) => <div className="review-cell" key={label}><span>{label}</span><strong>{value || t.noDetails}</strong></div>)}</div><div className="stage-actions"><button className="secondary-button" onClick={() => setStepAndAsk('date', t.change)}><RotateCcw size={16} />{t.edit}</button><button className="primary-button" onClick={() => setStepAndAsk('match')}>{t.find}<ArrowRight size={16} /></button></div></>}
              {step === 'match' && <><p className="section-subcopy">{t.intro} {t.tapCard}</p><div className="companion-grid">{matches.map(person => <button className={`companion-card ${booking.companionId === person.id ? 'chosen' : ''}`} key={person.id} onClick={() => { setBooking(b => ({ ...b, companionId: person.id })); setStep('confirm'); say(`${person.name}. ${t.confirm}`) }}><div className="person-top"><div className={`avatar ${person.color}`}>{person.initials}<span className="online-dot"></span></div><div className="person-id"><strong>{person.name}</strong><span>{localizedNote(person, lang)}</span></div><div className="person-rating"><Star size={13} fill="currentColor" /> {person.rating}</div></div><div className="person-facts"><span><Languages size={14} />{person.languages.map(language => localizedLanguage(language, lang)).join(' · ')}</span><span><Heart size={14} />{localizedExperience(person, lang)}</span></div><div className="person-bottom"><span className="demo-pill">{t.sample}</span><span className="rate-label">₹200 <small>/ {t.perHour}</small></span></div><span className="card-disclaimer">{t.demoLabel}</span></button>)}</div><p className="disclaimer-line"><ShieldCheck size={14} /> {t.incl} · {t.noPayment}</p></>}
              {step === 'confirm' && selected && <div className="confirm-card"><div className={`avatar ${selected.color}`}>{selected.initials}<span className="online-dot"></span></div><div className="confirm-copy"><span className="eyebrow">{t.selectedFor}</span><h3>{selected.name}</h3><p>{localizedPurpose(booking.purpose, lang)} · {prettyDate(booking.date, lang)} · {displayTime(booking.time, lang)}</p><div className="confirm-total">{t.estimated}: <strong>₹{estimated}</strong><small> ({booking.duration} {t.hours} × ₹200)</small></div><span className="demo-pill">{t.noPayment}</span></div><div className="confirm-actions"><button className="primary-button" onClick={() => updateStatus('Confirmed', 'track', t.bookingConfirmed)}><CheckCheck size={17} />{t.confirmBooking}</button><button className="text-button" onClick={() => setStepAndAsk('match', t.change)}><ArrowLeft size={15} />{t.edit}</button></div></div>}
              {(step === 'track' || step === 'cancel-check' || step === 'rating' || step === 'done') && <><div className="status-track">{STATUS.map((item, i) => <div className={`status-step ${i <= progressIndex ? 'complete' : ''} ${i === progressIndex ? 'current' : ''}`} key={item}><span className="track-node">{i < progressIndex ? <Check size={13} /> : i + 1}</span><span>{localizedStatus(item, lang)}</span></div>)}</div><div className="tracking-summary"><div className="tracking-person"><div className={`avatar small ${selected?.color ?? 'sage'}`}>{selected?.initials ?? 'AC'}</div><div><strong>{selected?.name ?? 'Your companion'}</strong><span>{booking.destination} · {prettyDate(booking.date, lang)} {lang === 'hi' ? 'को' : 'at'} {displayTime(booking.time, lang)}</span></div><div className="status-badge"><span></span>{localizedStatus(booking.status, lang)}</div></div><div className="tracking-price">{t.estimated}<strong>₹{estimated}</strong><small>{t.perHourOnly}</small></div></div>
                {step === 'track' && <div className="demo-controls"><div className="control-title"><span>{t.control}</span><span className="demo-pill">{t.demo}</span></div>{booking.status === 'Confirmed' && <button onClick={() => updateStatus('Companion arrived', 'track', t.arrivedPrompt)}><Check size={15} />{t.arrived}</button>}{booking.status === 'Companion arrived' && <button onClick={() => updateStatus('Outing in progress', 'track', t.progressPrompt)}><Play size={15} />{t.begin}</button>}{booking.status === 'Outing in progress' && <button onClick={() => updateStatus('Completed', 'rating', `${t.donePrompt} ${t.ratePrompt}`)}><CheckCheck size={15} />{t.finish}</button>}{booking.status === 'Completed' && <div className="complete-notice"><CheckCheck size={18} />{t.donePrompt}</div>}{booking.status !== 'Completed' && <button className="cancel-link" onClick={() => setStepAndAsk('cancel-check')}>{t.cancel}</button>}</div>}
                {step === 'cancel-check' && <div className="cancel-confirm"><span>{t.cancelTitle}</span><button className="secondary-button" onClick={() => { setStep('track'); say(t.keep) }}>{t.no}</button><button className="danger-button" onClick={() => { setBooking(initialBooking()); setStep('welcome'); say(t.cancelDone) }}>{t.confirmCancel}</button></div>}
                {step === 'rating' && <div className="rating-box"><span>{t.ratePrompt} <small>{t.ratingOptional}</small></span><div className="star-buttons">{[1,2,3,4,5].map(n => <button key={n} onClick={() => { setBooking(b => ({ ...b, rating: n })); setStep('done'); say(t.thankYou) }} aria-label={`${n} stars`}><Star size={22} /></button>)}</div></div>}
                {step === 'done' && <div className="complete-notice done"><CheckCheck size={18} />{booking.rating ? t.ratingMade : t.thankYou}<button className="text-button" onClick={resetDemo}>{t.restart}<ArrowRight size={15} /></button></div>}
              </>}
            </div>
          )}
        </section>

        <aside className="conversation-card" aria-label={t.live}>
          <div className="conversation-header"><div className="assistant-avatar"><AudioLines size={19} /></div><div className="assistant-title"><div><strong>{t.live}</strong><span className="live-indicator">{status === 'listening' ? t.listening : statusLabel}</span></div><small>{t.beside}</small></div><button className="icon-button voice-toggle" onClick={() => { setVoiceOn(!voiceOn); window.speechSynthesis?.cancel() }} aria-label={voiceOn ? t.mute : t.unmute}>{voiceOn ? <Volume2 size={18} /> : <VolumeX size={18} />}</button></div>
          <div className="conversation-context"><span className="context-icon"><Headphones size={14} /></span><span>{t.repeatHint}</span></div>
          <div className="messages" ref={transcriptRef} aria-live="polite">{messages.map((message, i) => <div className={`message-row ${message.role}`} key={message.id}><div className={message.role === 'assistant' ? 'message-avatar' : 'message-avatar user-avatar'}>{message.role === 'assistant' ? <Heart size={13} fill="currentColor" /> : 'You'}</div><div className="message-content"><span className="message-label">{message.role === 'assistant' ? 'ACCOMPANY' : 'YOU'}{i === messages.length - 1 && message.role === 'user' ? ` · ${t.externalDetected}` : ''}</span><div className="bubble">{message.text}</div>{message.role === 'assistant' && <button className="replay-mini" onClick={() => speak(message.text)} aria-label={t.repeat}><Volume2 size={13} /></button>}</div></div>)}</div>
          {step === 'welcome' && <div className="welcome-shortcuts"><span>{t.choosePurpose}</span><div className="shortcut-grid">{PURPOSES.map(({ value, hi, icon: Icon }) => <button key={value} onClick={() => { const next = { ...booking, purpose: value }; setBooking(next); setStepAndAsk(missingStep(next)) }}><Icon size={16} />{lang === 'hi' ? hi : value}</button>)}</div></div>}
          {step === 'purpose' && <div className="welcome-shortcuts"><span>{t.choosePurpose}</span><div className="shortcut-grid">{PURPOSES.map(({ value, hi, icon: Icon }) => <button key={value} onClick={() => { const next = { ...booking, purpose: value }; setBooking(next); setStepAndAsk(missingStep(next)) }}><Icon size={16} />{lang === 'hi' ? hi : value}</button>)}</div></div>}
          {step === 'review' && <div className="inline-actions"><button onClick={() => setStepAndAsk('match')} className="primary-mini">{t.find}<ArrowRight size={14} /></button></div>}
          {step === 'confirm' && <div className="inline-actions"><button onClick={() => updateStatus('Confirmed', 'track', t.bookingConfirmed)} className="primary-mini"><Check size={14} />{t.confirmBooking}</button><button onClick={() => setStepAndAsk('cancel-check')} className="small-link">{t.cancel}</button></div>}
          {step === 'track' && <div className="inline-actions"><button className="status-question" onClick={() => say(`${t.statusQuestion}: ${localizedStatus(booking.status, lang)}.`)}><CircleHelp size={14} />{t.support}</button><button className="primary-mini" onClick={startNewVisit}><RotateCcw size={13} />{t.restart}</button></div>}
          {step === 'rating' && <div className="inline-actions"><div className="star-buttons compact-stars">{[1,2,3,4,5].map(n => <button key={n} onClick={() => { setBooking(b => ({ ...b, rating: n })); setStep('done'); say(t.thankYou) }} aria-label={`${n} stars`}><Star size={19} /></button>)}</div><button className="small-link" onClick={() => setStep('done')}>{t.skip}</button></div>}
          <div className="composer-area"><div className="voice-area"><button className={`mic-button ${status === 'listening' ? 'recording' : ''}`} onClick={startListening} aria-label={status === 'listening' ? t.listeningOn : t.mic}><span className="mic-halo"></span>{status === 'listening' ? <MicOff size={21} /> : <Mic size={21} />}</button><div className="mic-copy"><strong>{status === 'listening' ? t.listeningOn : t.mic}</strong><span>{recognitionAvailable ? t.clickToStart : t.typedFallback}</span></div><span className={`state-dot ${status}`}></span></div><form className="text-composer" onSubmit={e => { e.preventDefault(); submit() }}><input ref={inputRef} value={text} onChange={e => setText(e.target.value)} placeholder={t.type} aria-label={t.message} /><button type="submit" disabled={!text.trim()} aria-label={t.send}><Send size={16} /></button></form><div className="composer-foot"><span>{t.external}</span><span><ShieldCheck size={12} /> {t.saved}</span></div></div>
        </aside>
      </main>
      <footer className="page-footer"><span>© Accompany · {t.demo}</span><span>{t.disclaimer}</span><button className="text-button" onClick={resetDemo}>{t.restart}<RotateCcw size={13} /></button></footer>
      {showSettings && <div className="modal-backdrop" role="presentation" onClick={() => setShowSettings(false)}><section className="settings-modal" role="dialog" aria-modal="true" aria-labelledby="settings-title" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => setShowSettings(false)} aria-label="Close"><X size={18} /></button><div className="modal-icon"><Heart size={20} fill="currentColor" /></div><div className="eyebrow">ACCOMPANY · DEMO</div><h2 id="settings-title">{t.things}</h2><p>{t.assisted}</p><p>{t.external}</p><p>{t.fallbackWarn}</p><div className="modal-footer"><ShieldCheck size={15} />{t.privacy}</div></section></div>}
    </div>
  )
}
