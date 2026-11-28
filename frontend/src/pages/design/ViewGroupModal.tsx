import type { GroupDefinition } from '../../store/plateStore';

interface ViewGroupModalProps {
  group: GroupDefinition;
  wellCount: number;
  onClose: () => void;
}

const Row = ({ label, value }: { label: string; value: string }) => (
  <div className="detail-row">
    <dt>{label}</dt>
    <dd>{value || 'Not set'}</dd>
  </div>
);

export const ViewGroupModal = ({ group, wellCount, onClose }: ViewGroupModalProps) => (
  <div className="modal-overlay" onClick={onClose}>
    <div className="modal-content" role="dialog" aria-modal="true" aria-labelledby="view-group-title" onClick={(e) => e.stopPropagation()}>
      <h3 id="view-group-title">Group: {group.name}</h3>
      <dl className="modal-form detail-list">
        <Row label="Wells" value={String(wellCount)} />
        <Row label="Seeding density" value={`${group.density} cells/well`} />
        <Row label="Cell line" value={group.cellLine ?? ''} />
        <Row label="Genetic modification" value={group.modification ?? ''} />
        <Row label="Passage" value={group.passage ?? ''} />
        <Row label="Viability" value={group.viability != null ? `${group.viability} %` : ''} />
      </dl>
      <div className="modal-actions">
        <button onClick={onClose} className="action-btn">Close</button>
      </div>
    </div>
  </div>
);
