import React from 'react';

export default function FloorPlanGrid({
  booths = [],
  cols = 6,
  selectedBoothId = null,
  onSelectBooth,
  title = 'Interactive Exhibition Floor Plan',
}) {
  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <h3 style={{ margin: 0, fontSize: '1.05rem' }}>{title}</h3>
          <p style={{ margin: '2px 0 0', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            Select any booth tile to inspect dimensions, exhibitor assignment, or reserve space.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <span className="badge badge-teal">Available</span>
          <span className="badge badge-warning">Reserved</span>
          <span className="badge badge-success">Occupied</span>
          <span className="badge badge-neutral">Maintenance</span>
        </div>
      </div>

      <div className="panel-body">
        {booths.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>No floor plan booths configured for this expo.</p>
        ) : (
          <div className="floor-grid-wrap">
            <div
              className="floor-grid"
              style={{ gridTemplateColumns: `repeat(${cols || 6}, minmax(110px, 1fr))` }}
            >
              {booths.map((booth) => {
                const isSelected = selectedBoothId === booth._id;
                const company = booth.application?.companyName || booth.exhibitor?.organization;
                return (
                  <button
                    key={booth._id}
                    type="button"
                    onClick={() => onSelectBooth && onSelectBooth(booth)}
                    className={`booth-tile ${booth.status} ${isSelected ? 'selected' : ''}`}
                    aria-label={`Booth ${booth.boothNumber}, ${booth.status}, ${booth.size}`}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                      <strong className="tabular-nums" style={{ fontSize: '0.94rem', color: 'var(--brand-primary)' }}>
                        {booth.boothNumber}
                      </strong>
                      <span style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                        {booth.status}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                      {booth.size}
                    </div>
                    <div
                      style={{
                        fontSize: '0.76rem',
                        color: company ? 'var(--text-primary)' : 'var(--text-muted)',
                        fontWeight: company ? 600 : 400,
                        marginTop: 'auto',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        width: '100%',
                      }}
                    >
                      {company || `$${booth.price.toLocaleString()}`}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
