// Shapes returned by the NestJS API (see SYSTEM_DOCUMENTATION.md). Dates are ISO strings.

export type Role = 'PATIENT' | 'THERAPIST' | 'GUARDIAN' | 'ADMIN';

export interface GuardianLink {
  id: string;
  patientId: string;
  guardianEmail: string;
  guardianName?: string | null;
  guardianPhone?: string | null;
  relationship?: string | null;
  isConfirmed: boolean;
}

export interface PatientProfile {
  id: string;
  userId: string;
  dateOfBirth?: string | null;
  gender?: string | null;
  emergencyContact?: string | null;
  conditions: string[];
}

export interface TherapistProfile {
  id: string;
  userId: string;
  bio?: string | null;
  specializations: string[];
  qualifications: string[];
  experienceYears: number;
  consultationFee?: number | null;
  availableDays: string[];
  availableTimeFrom?: string | null;
  availableTimeTo?: string | null;
  rating?: number | null;
  totalReviews: number;
  isVerified: boolean;
  /** International digits only (e.g. 923001234567), for wa.me links. */
  whatsappNumber?: string | null;
  /** API path of the approved therapist's photo (e.g. /therapist/<id>/photo), or null. */
  photoUrl?: string | null;
}

/** The slim user the app keeps in its persisted auth state. */
export interface SessionUser {
  id: string;
  name: string;
  role: Role;
}

/** Full profile from GET /user/profile. */
export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: Role;
  profileImage?: string | null;
  phone?: string | null;
  isActive: boolean;
  /** Set once the guided tour is finished or skipped; it is not shown again. */
  onboardingCompletedAt?: string | null;
  /** Optional camera input. false: the camera screen is unavailable and facial signals carry no weight. */
  cameraAnalysisEnabled?: boolean;
  createdAt: string;
  updatedAt: string;
  patientProfile?: PatientProfile | null;
  therapistProfile?: TherapistProfile | null;
  guardianLink?: GuardianLink | null;
}

export interface AuthResponse {
  id: string;
  name: string;
  role: Role;
  accessToken: string;
  refreshToken: string;
}

export interface UpdateProfileInput {
  name?: string;
  phone?: string;
  patientProfile?: {
    dateOfBirth?: string;
    gender?: string;
    emergencyContact?: string;
    conditions?: string[];
  };
}

export interface SetGuardianInput {
  guardianEmail: string;
  guardianName?: string;
  guardianPhone?: string;
  relationship?: string;
}

// ---- Emotions, journal, mood
export type EmotionLabel = 'joy' | 'sadness' | 'anger' | 'fear' | 'disgust' | 'surprise' | 'neutral';

export interface JournalEntry {
  id: string;
  userId: string;
  title?: string | null;
  content: string;
  detectedEmotion?: EmotionLabel | null;
  emotionScore?: number | null;
  isCrisis: boolean;
  therapistComment?: string | null;
  isReviewed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Paginated<T> {
  entries: T[];
  total: number;
  page: number;
  totalPages: number;
}

export interface MoodLog {
  id: string;
  userId: string;
  mood: EmotionLabel;
  intensity: number;
  note?: string | null;
  /** The note matched the shared crisis check. */
  isCrisis?: boolean;
  /** Helpline text, present only when isCrisis. */
  crisisSupport?: string;
  /** Tone of the note from the emotion model. Null: no note, or the model was unavailable. Never replaces `mood`. */
  detectedEmotion?: EmotionLabel | null;
  emotionScore?: number | null;
  /** Energy 1-10 and hours slept (optional; bipolar pathway chart). */
  energy?: number | null;
  sleepHours?: number | null;
  /** Present when several short nights were logged this week (a person was asked to check in). */
  sleepNotice?: string;
  loggedAt: string;
}

export interface MoodInsights {
  totalLogs: number;
  dominantEmotion: EmotionLabel | null;
  averageIntensity: number;
  emotionBreakdown: Partial<Record<EmotionLabel, number>>;
  dailyAverages: { date: string; averageIntensity: number; logCount: number }[];
  averageEnergy?: number | null;
  averageSleepHours?: number | null;
}

// ---- Chat
export interface ChatMessage {
  id: string;
  sessionId: string;
  role: 'user' | 'assistant';
  content: string;
  detectedEmotion?: EmotionLabel | null;
  isCrisis: boolean;
  createdAt: string;
}

export interface ChatSession {
  id: string;
  userId: string;
  title?: string | null;
  createdAt: string;
  endedAt?: string | null;
  messages?: ChatMessage[];
}

export interface SendMessageResult {
  reply: string;
  detectedEmotion: EmotionLabel;
  emotionScore: number;
  isCrisis: boolean;
}

// ---- Care: appointments, therapists, CBT
export type AppointmentStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
export type SessionType = 'ONLINE' | 'IN_PERSON';

export interface PersonRef {
  id: string;
  name: string;
  email: string;
  profileImage?: string | null;
}

export interface Appointment {
  id: string;
  patientId: string;
  therapistId: string;
  scheduledAt: string;
  duration: number;
  sessionType: SessionType;
  status: AppointmentStatus;
  notes?: string | null;
  therapistNotes?: string | null;
  meetingLink?: string | null;
  createdAt: string;
  therapist?: PersonRef;
  patient?: PersonRef;
}

export interface CreateAppointmentInput {
  therapistId: string; // the therapist's USER id (TherapistListItem.user.id)
  scheduledAt: string;
  duration?: number;
  sessionType?: SessionType;
  notes?: string;
}

export interface TherapistReview {
  id: string;
  therapistProfileId: string;
  patientId: string;
  rating: number;
  comment?: string | null;
  createdAt: string;
}

/** Item of GET /therapist. `id` is the PROFILE id (used for reviews); `user.id` is used to book. */
export interface TherapistListItem extends TherapistProfile {
  user: PersonRef;
}

export interface TherapistDetail extends TherapistListItem {
  reviews: TherapistReview[];
}

export interface CbtExercise {
  id: string;
  title: string;
  description: string;
  category: string;
  steps: string[];
  duration?: number | null;
  difficulty: string;
  isActive: boolean;
  /** Pathway activities only: a repeatable form, its safety note and clinical review status. */
  slug?: string | null;
  pathway?: Pathway | null;
  fields?: ActivityField[] | null;
  safetyNote?: string | null;
  reviewStatus?: 'DRAFT' | 'CLINICIAN_REVIEWED' | string;
  /** Display-only Urdu text (draft translation). Answers stay keyed to the English fields and options. */
  translations?: { ur?: ActivityTranslation } | null;
  /** Published self-help material that uses the same technique (only where it was checked). */
  source?: { title: string; url: string } | null;
}

/** One suggested thinking pattern for a written thought. */
export interface ThinkingPattern {
  id: string;
  name: string;
  meaning: string;
  question: string;
}
export interface ActivityTranslation {
  title: string;
  description: string;
  safetyNote: string;
  steps: string[];
  status?: string;
  fields: Record<string, { label: string; help?: string; placeholder?: string; options?: string[]; ends?: [string, string] }>;
}
export type ContentLanguage = 'en' | 'ur';

// ---- Support pathways (OCD, bipolar-related): screening support, never a diagnosis
export type Pathway = 'OCD' | 'BIPOLAR' | 'PSYCHOSIS';
/** Pathways the app offers (PSYCHOSIS is out of scope since 2026-12-17; old records may still carry it). */
export const PATHWAYS: Pathway[] = ['OCD', 'BIPOLAR'];
export function toPathway(raw: unknown): Pathway | undefined {
  return PATHWAYS.find((p) => p === raw);
}

export type FieldKind = 'text' | 'longtext' | 'scale' | 'number' | 'choice' | 'list';
export interface ActivityField {
  key: string;
  label: string;
  kind: FieldKind;
  required?: boolean;
  help?: string;
  placeholder?: string;
  min?: number;
  max?: number;
  ends?: [string, string];
  options?: string[];
  maxItems?: number;
}
export type ActivityAnswers = Record<string, string | number | string[]>;

export interface ActivityEntry {
  id: string;
  userId: string;
  exerciseId: string;
  answers: ActivityAnswers;
  isCrisis: boolean;
  createdAt: string;
  crisisSupport?: string;
  exercise?: { id: string; title: string; pathway: Pathway | null; fields: ActivityField[] | null };
}

export interface PathwayQuestion {
  id: string;
  text: string;
  kind: 'choice' | 'text';
  options?: string[];
  help?: string;
  /** Urdu display text; options[i] in Urdu is ur.options[i] (the English value is what gets saved). */
  ur?: { text: string | null; help: string | null; options?: string[] };
}
export interface PathwayDefinition {
  pathway: Pathway;
  name: string;
  intro: string;
  /** null when no validated questionnaire is included yet (psychosis). */
  questionnaire: QuestionnaireType | null;
  questionnaireName: string | null;
  /** Optional further questionnaires offered on the pathway (e.g. HCL-32 for bipolar). */
  extraQuestionnaires?: { type: QuestionnaireType; name: string }[];
  questionnaireNote?: string;
  questions: PathwayQuestion[];
  reviewStatus: 'DRAFT' | 'CLINICIAN_REVIEWED';
  ur?: { name: string; intro: string; status: string; note: string };
}
export interface PathwayAnswer {
  questionId: string;
  choice?: string;
  text?: string;
  /** 'voice' when the text was dictated, then checked by the patient. */
  inputMode?: 'typed' | 'voice';
}
export type EntryMode = 'PATIENT_REPORTED' | 'PATIENT_ASSISTED_ENTRY';
export type NextStepCode = 'information' | 'routine_assessment' | 'prompt_assessment' | 'urgent_support';
export interface PathwayAssessmentItem {
  id: string;
  pathway: Pathway;
  safetyFlag: boolean;
  nextStep: NextStepCode;
  entryMode?: EntryMode;
  createdAt: string;
  reviewStatus?: 'PENDING' | 'REVIEWED';
  reviewedAt?: string | null;
}
export type SourceLabel = 'PATIENT_REPORTED' | 'PATIENT_ASSISTED_ENTRY' | 'GUARDIAN_OBSERVED' | 'AI_GENERATED_SUMMARY' | 'CLINICIAN_REVIEWED';
export interface PathwaySummary {
  id: string;
  pathway: Pathway;
  pathwayName: string;
  createdAt: string;
  title: string;
  disclaimer: string;
  patientReport: {
    source: SourceLabel;
    /** Set for an assisted entry: explains that the answers are still the patient's own. */
    note?: string | null;
    answers: { questionId: string; question: string; choice: string | null; text: string | null; inputMode?: 'typed' | 'voice' | null; skipped: boolean }[];
  };
  questionnaire:
    | { source: SourceLabel; instrument: string; type: QuestionnaireType; takenAt: string; score: number; result: string; interpretation?: Interpretation | null; subscores?: Record<string, unknown> | null; missing?: undefined; notIncluded?: undefined }
    | { source: SourceLabel; instrument: string; type: QuestionnaireType; missing: true; notIncluded?: undefined }
    | { source: SourceLabel; instrument: null; type: null; notIncluded: true; note: string | null; missing?: undefined };
  /** Optional further questionnaires the patient has taken (e.g. HCL-32). */
  otherQuestionnaires?: { source: SourceLabel; instrument: string; type: QuestionnaireType; takenAt: string; score: number; result: string; interpretation?: Interpretation | null }[];
  tracking:
    | { kind: 'activities'; source: SourceLabel; days: number; activities: { exerciseId: string; title: string; entries: number }[] }
    | { kind: 'mood_energy_sleep'; source: SourceLabel; days: number; checkIns: number; averageEnergy: number | null; averageSleepHours: number | null; shortestSleepHours: number | null; nightsUnder5Hours: number };
  guardianObservations: { source: SourceLabel; collected: boolean; note: string; days?: number; items?: GuardianObservation[] };
  clinicianReview?: { source: SourceLabel; status: 'PENDING' | 'REVIEWED'; reviewerName: string | null; reviewedAt: string | null; note: string | null };
  safety: { flagged: boolean; message: string };
  nextStep: { code: NextStepCode; text: string; textUr?: string };
  limitations: string[];
  contentStatus: 'DRAFT' | 'CLINICIAN_REVIEWED';
}

export interface GuardianObservation {
  id: string;
  source: 'GUARDIAN_OBSERVED';
  category: string;
  categoryLabel: string;
  description: string;
  observedOn: string;
  isCrisis: boolean;
  createdAt: string;
  guardianName: string;
  relationship: string | null;
}
export type GuardianPermissionKey = 'MOOD_SLEEP' | 'PATHWAY_NEXT_STEPS' | 'ACTIVITY_PROGRESS' | 'APPOINTMENTS' | 'DAILY_SUMMARY' | 'CRISIS_ALERT' | 'CRISIS_WORDS';
export interface GuardianAccess {
  link: {
    guardianName: string | null;
    guardianEmail: string;
    relationship: string | null;
    account: { name: string | null; acceptedAt: string | null } | null;
    invite: { code: string; expiresAt: string } | null;
    permissions: GuardianPermissionKey[];
  } | null;
  permissionOptions: { key: GuardianPermissionKey; label: string; detail: string }[];
  observations: GuardianObservation[];
}
export interface PrivacyOverview {
  accessLog: { id: string; at: string; actorName: string; actorRole: string | null; description: string; outcome: string }[];
  consents: { id: string; type: 'GUARDIAN_SHARING' | 'THERAPIST_SHARING' | 'PRIVACY_TERMS' | 'CAMERA_ANALYSIS'; title?: string; withName: string; items: string[]; version: string; grantedAt: string; revokedAt: string | null; active: boolean }[];
}

export interface ErpStep {
  description: string;
  expectedDistress: number;
}
export interface ErpProgress {
  id: string;
  planId: string;
  stepIndex: number;
  distressBefore: number;
  distressAfter: number;
  note?: string | null;
  isCrisis: boolean;
  createdAt: string;
  crisisSupport?: string;
}
export interface ErpPlan {
  id: string;
  patientId: string;
  therapistId: string;
  title: string;
  steps: ErpStep[];
  instructions?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  therapist: { id: string; name: string };
  progress: ErpProgress[];
}

export interface ExerciseCompletion {
  id: string;
  userId: string;
  exerciseId: string;
  completedAt: string;
  feedback?: string | null;
  rating?: number | null;
  exercise: CbtExercise;
}

// ---- Notifications
export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}

// ---- Screening: questionnaires, face/voice/text analysis, fused risk indicator
export type QuestionnaireType = 'PHQ9' | 'GAD7' | 'OCIR' | 'DASS21' | 'MDQ' | 'PQ16' | 'HCL32';

export interface QuestionnaireDefinition {
  type: QuestionnaireType;
  name: string;
  measures: string;
  instructions: string;
  options: { value: number; label: string }[];
  items: string[];
  /** Per-item answer options by 0-based index (e.g. MDQ question 3). */
  itemOptions?: Record<string, { value: number; label: string }[]>;
  /** Text printed with the published form, shown verbatim. */
  note?: string;
}

/** What a score means, computed by the API (backend/src/questionnaire/interpretation.ts). */
export interface Interpretation {
  score: number;
  maxScore: number;
  unit: string;
  rating: string;
  /** NONE: this questionnaire publishes no severity levels, only a cut-off. */
  ratingKind: 'SEVERITY' | 'IMPACT' | 'NONE';
  ratingLevel: 0 | 1 | 2 | 3 | null;
  bands: { label: string; from: number; to: number }[];
  cutoff: number;
  screenPositive: boolean;
  screenText: string;
  parts: { label: string; score: number; max: number }[];
  facts: { label: string; value: string }[];
  meaning: string;
  source: string;
}

export interface QuestionnaireResponse {
  id: string;
  userId: string;
  type: QuestionnaireType;
  answers: number[];
  score: number;
  severityLabel: string;
  subscores?: Record<string, unknown> | null;
  entryMode?: EntryMode;
  interpretation?: Interpretation | null;
  scoringVersion?: string;
  createdAt: string;
  /** Present only on the response to a submit (PHQ-9 item 9 or an equivalent crisis item). */
  crisisFlag?: boolean;
  crisisSupport?: string;
  disclaimer?: string;
}

export interface TextAnalysisResult {
  available: boolean;
  reason?: 'non_english' | 'empty_text' | 'model_unavailable';
  sentiment: { label: 'positive' | 'neutral' | 'negative'; score: number } | null;
  emotionalTone: { emotion: EmotionLabel; score: number; scores: Record<string, number> } | null;
  depressionLanguageScore: number | null;
  anxietyLanguageScore: number | null;
  stressLanguageScore: number | null;
  unavailableSignals: string[];
  crisisFlag: boolean;
  crisisSupport?: string;
  models: Record<string, string>;
  note: string;
}

export interface VoiceAnalysisResult {
  transcript: string;
  duration: number;
  language: string;
  languageProbability: number;
  speakingRate: number;
  pauseCount: number;
  models: Record<string, string>;
  note: string;
  textAnalysis: TextAnalysisResult;
  /** Lets the patient correct the transcript (null if nothing was stored). */
  textSignalId: string | null;
}

export interface TranscriptCorrection {
  transcript: string;
  textAnalysis: TextAnalysisResult;
  textSignalId: string;
  corrected: true;
}

/** Speech-to-text only (dictating an answer): nothing scored or stored. */
export interface Transcription {
  transcript: string;
  language: string;
  crisisFlag: boolean;
}

/** One questionnaire over time, same scoring version only. */
export interface QuestionnaireTrend {
  type: QuestionnaireType;
  name: string;
  measures: string;
  scoringVersion: string;
  otherVersionCount: number;
  points: { id: string; takenAt: string; score: number; maxScore?: number | null; cutoff?: number | null; result: string; entryMode: EntryMode; changeFromPrevious: number | null }[];
  note: string;
}

export interface FaceAnalysisResult {
  emotion: string;
  emotionScores: Record<string, number>;
  eyeContact: boolean;
  blinkRate: number | null;
  headPose: { yaw: number; pitch: number; roll: number };
  models: Record<string, string>;
  note: string;
}

export interface RiskRecommendation {
  id: string;
  priority: 'urgent' | 'high' | 'normal';
  text: string;
  /** In-app feature this points to, when there is one. */
  action?: 'helpline' | 'book_therapist' | 'cbt_exercises' | 'questionnaire';
}

export type RiskSource = 'questionnaire' | 'text' | 'facial';
export type RiskCondition = 'depression' | 'anxiety' | 'stress' | 'ocd' | 'bipolar';

export interface RiskSourceContribution {
  source: RiskSource;
  /** 0-100 score this source gives this condition. */
  score: number;
  /** Weight after renormalizing over the sources actually present. */
  weight: number;
  detail: string;
}

export interface RiskConditionResult {
  risk: number;
  level: 'Low' | 'Mild' | 'Moderate' | 'High';
  confidence: 'high' | 'low';
  capped: boolean;
  sources: RiskSourceContribution[];
}

export interface RiskBreakdown {
  method: string;
  weights: { questionnaire: number; text: number; facial: number };
  /** Sources the patient switched off (e.g. the camera); they carried no weight. */
  disabledSources?: RiskSource[];
  noQuestionnaireCap: number;
  conditions: Partial<Record<RiskCondition, RiskConditionResult>>;
  questionnairesUsed: { type: QuestionnaireType; score: number; takenAt: string }[];
  recordedNotScored: {
    voice?: { speakingRate: number; pauseCount: number; duration: number; language: string };
    facial?: { eyeContact: boolean; headPose: { yaw: number; pitch: number; roll: number } };
  };
  recommendations: RiskRecommendation[];
}

/** A 0-100 risk indicator per condition; null means "not enough recent input", never a fake 0. */
export interface RiskAssessment {
  id: string;
  userId: string;
  depressionRisk: number | null;
  anxietyRisk: number | null;
  stressRisk: number | null;
  ocdRisk: number | null;
  crisisFlag: boolean;
  confidence: 'low' | 'high';
  /** Modes that contributed to the numbers ("voice" = its transcript, via text analysis). */
  inputsUsed: ('questionnaire' | 'text' | 'voice' | 'facial')[];
  breakdown: RiskBreakdown;
  computedAt: string;
  /** Present when this came straight from POST /screening/assess (not from history). */
  disclaimer?: string;
}

// ---- API errors (GlobalExceptionFilter shape)
export interface ApiErrorBody {
  statusCode: number;
  timestamp?: string;
  path?: string;
  message: string | string[];
  /** Stable reason, when the API gives one (e.g. EMAIL_NOT_VERIFIED). */
  code?: string;
}

// ---- Sharing with a therapist (patient side)
/** The patient's state with one therapist. A WhatsApp tap (contactedAt) grants no access; sharing does. */
export interface SharingState {
  contactedAt: string | null;
  sharedAt: string | null;
  sharing: boolean;
}

export interface TherapistConnection {
  therapistProfileId: string;
  name: string;
  specializations: string[];
  photoUrl: string | null;
  contactedAt: string | null;
  sharedAt: string | null;
}

/** A CBT exercise suggested by the fixed rules, from the patient's own answers. */
export interface ExerciseSuggestion {
  id: string;
  exercise: Pick<CbtExercise, 'id' | 'slug' | 'title' | 'category' | 'pathway' | 'duration' | 'reviewStatus'>;
  /** Plain-language reasons, e.g. "Your PHQ-9 on 2026-12-10: Moderate." */
  reasons: string[];
  /** PENDING until a clinician checks it; APPROPRIATE once they agreed (NOT_APPROPRIATE ones are never sent). */
  reviewStatus: 'PENDING' | 'APPROPRIATE';
  reviewNote: string | null;
  updatedAt: string;
}

/** Sign-up result: the account is created once the emailed code is entered. */
export interface SignUpResult {
  email: string;
  verificationRequired: boolean;
}
