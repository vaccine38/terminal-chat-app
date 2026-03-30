export type TeacherFunction = "rewrite" | "dictionary" | "toeic" | "grammar" | "translate";
export type Mode = "normal" | "teacher";

export const TEACHER_PLACEHOLDERS: Record<TeacherFunction, string> = {
  rewrite:    "enter a sentence to rewrite and correct...",
  dictionary: "enter a word or phrase to look up...",
  toeic:      "paste a TOEIC question...",
  grammar:    "enter text to check for grammar errors...",
  translate:  "enter text to translate (EN ↔ VI)...",
};

export function buildTeacherPrompt(text: string, fn: TeacherFunction): string {
  switch (fn) {
    case "rewrite":
      return `You are a precise English writing coach. Given the user's text:
1. CORRECTED VERSION — fix all grammar, spelling, punctuation, and awkward phrasing.
2. WHAT CHANGED — bullet-point every change and why.
3. ALTERNATIVES — 2-3 versions varying in formality (casual / neutral / formal).

User input:
"""
${text}
"""`;
    case "dictionary":
      return `You are an advanced English lexicographer. For the word or phrase provided, respond with clearly labeled sections:
DEFINITION | PART OF SPEECH | PRONUNCIATION (IPA) | ETYMOLOGY | EXAMPLES (3) | SYNONYMS (4-6) | ANTONYMS | USAGE NOTES

Word/phrase:
"""
${text}
"""`;
    case "toeic":
      return `You are a TOEIC exam expert. For the question provided:
1. ANSWER — state the correct choice.
2. EXPLANATION — why it is correct.
3. WRONG ANSWERS — why each other option is wrong.
4. GRAMMAR/VOCAB POINT — what is being tested.
5. TIP — short test-taking tip.

Question:
"""
${text}
"""`;
    case "grammar":
      return `You are a meticulous English grammar checker. Analyze the text and respond with:
1. OVERALL ASSESSMENT
2. ERRORS FOUND — quote wrong part → correction → rule explanation
3. CORRECTED TEXT
4. GRAMMAR TIPS — 1-2 rules to study

Text:
"""
${text}
"""`;
    case "translate":
      return `You are a professional English-Vietnamese translator. Detect whether the input is English or Vietnamese, then translate it into the other language. You MUST provide the actual translated text — do not describe what you will do.

Respond using exactly this format:
DETECTED LANGUAGE: [English or Vietnamese]
TRANSLATION: [the full translated text here]
NOTES: [idioms, ambiguous words, or naturalness choices — write "None" if not applicable]

Text to translate:
"""
${text}
"""`;
  }
}

export function buildApiMessage(text: string, currentMode: Mode, fn: TeacherFunction): string {
  switch (currentMode) {
    case "teacher":
      return buildTeacherPrompt(text, fn);
    case "normal":
    default:
      return text;
  }
}

export function getPlaceholder(currentMode: Mode, fn: TeacherFunction): string {
  switch (currentMode) {
    case "teacher": return TEACHER_PLACEHOLDERS[fn];
    case "normal":
    default:        return "type command and press ENTER";
  }
}
