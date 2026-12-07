import type { Participant, Topic } from '../types';

interface AssignmentsViewProps {
  participants: Participant[];
  topicsById: Map<number, Topic>;
}

export function AssignmentsView({ participants, topicsById }: AssignmentsViewProps) {
  const count = participants.length;
  return (
    <section className="assignments-shell phase-enter" aria-label="Final Topic Assignments">
      <div className="panel-header-row">
        <div>
          <h1 className="section-heading">
            {count === 1 ? 'Topic Assignment' : 'Final Topic Assignments'}
          </h1>
          <p className="section-sub">
            {count === 1
              ? 'Your topic was drawn from the 20 wheel prompts. Review it below, then press Next in the bottom corner to start the 20-minute prep clock.'
              : `All ${count} participants received unique topics from the 20 drawn prompts. Review your questions, then press Next in the bottom corner to start the 20-minute prep clock.`}
          </p>
        </div>
        <span className="pool-pill tabular-nums">
          {count} / {count} Assigned
        </span>
      </div>

      <div className={`assignments-grid${count === 1 ? ' is-single' : ''}`}>
        {participants.map((participant, idx) => {
          const topic = participant.topicId ? topicsById.get(participant.topicId) : null;
          return (
            <article key={participant.id} className="assignment-card">
              <div className="assignment-top">
                <div className="assignment-speaker">
                  <span className="speaker-num tabular-nums">{idx + 1}</span>
                  <span className="speaker-name-lg">{participant.name}</span>
                </div>
                {topic && <span className="category-badge">{topic.category}</span>}
              </div>

              {topic ? (
                <>
                  <h2 className="assignment-topic-title">{topic.wheelLabel}</h2>
                  <p className="assignment-prompt-lg">{topic.prompt}</p>
                </>
              ) : (
                <p className="assignment-prompt-lg">No topic assigned yet.</p>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
