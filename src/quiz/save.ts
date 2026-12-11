import { joinWaitlist } from '../lib/waitlist'
import type { QState, Result } from './logic'

/**
 * The one place the quiz leaves the browser. Today it sends only the email and a source tag to the waitlist,
 * exactly what the existing call accepts. `answers` and `result` are accepted so the later web_quiz_hold
 * backend (web-quiz-v1 section 4) is a change to this file alone. Quiz answers are NOT sent anywhere yet.
 */
export async function saveQuiz(email: string, _answers: QState, _result: Result): Promise<boolean> {
  return joinWaitlist(email, 'quiz')
}
