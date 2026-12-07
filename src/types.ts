export type TopicCategory =
  | 'Personalities & Leaders'
  | 'Science & Phenomena'
  | 'History & Civilisations'
  | 'Psychology & Behaviour'
  | 'Mysteries & Discoveries'
  | 'Philosophy & Mythology'
  | 'Inventions & Future'
  | 'Environment & Global'
  | 'Thought & Debate'
  | 'IELTS Storytelling';

export interface Topic {
  id: number;
  category: TopicCategory;
  wheelLabel: string;
  prompt: string;
}

export type SessionPhase = 'wheel' | 'assignments' | 'prep' | 'stage';

export interface Participant {
  id: number;
  name: string;
  topicId: number | null;
  spinOrder: number | null;
}
