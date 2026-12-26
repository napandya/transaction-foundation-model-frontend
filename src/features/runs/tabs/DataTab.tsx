import { useState } from 'react';
import { Panel, Stat } from '../../../components/ui';
import { gb, num } from '../../../lib/format';
import type { TabProps } from './types';

export default function DataTab({ run }: TabProps) {
  const [q, setQ] = useState('');
  const s = run.storage,
    u = run.uploads,
    dataGb = run.dataGb ?? 0;
  const files = (u?.files ?? []).filter((f) =>
      f.key.toLowerCase().includes(q.trim().toLowerCase()),
    ),
    other = s ? Math.max(0, s.nasUsedGb - dataGb) : 0;
  return (
    <>
      <div className="row">
        <Panel>
          <Stat
            label="Tokenized data on the NAS"
            value={gb(run.dataGb)}
            note={`${run.files ? `${num(run.files)} files, ` : ''}${num(run.tokens)} tokens`}
            size={48}
          />
        </Panel>
        <Panel>
          <Stat
            label="Uploaded by this run"
            value={u ? `${num(u.totalMb, 1)} MB` : 'Nothing yet'}
            note={u && `${num(u.objects)} objects`}
            size={48}
          />
        </Panel>
        <Panel>
          <Stat
            label="S3 bucket"
            value={s?.bucket ?? 'Not reported'}
            note={s && `Prefix ${s.prefix}`}
          />
          {s && (
            <div>
              <span className={`chip ${s.connected ? 'ok' : 'hot'}`}>
                {s.connected ? 'Connected' : 'Not connected'}
              </span>
            </div>
          )}
        </Panel>
        <Panel>
          <Stat label="Dataset ID" value={run.datasetId ?? 'Not recorded'} />
        </Panel>
      </div>
      {s && (
        <Panel>
          <div className="split">
            <h2>NAS volume at {s.nasPath}</h2>
            <span>
              <strong>{gb(s.nasUsedGb)} used</strong>{' '}
              <span className="muted">of {gb(s.nasTotalGb)}</span>
            </span>
          </div>
          <div style={{ height: 40, display: 'flex', gap: 4 }}>
            <div
              style={{
                width: `${(dataGb / s.nasTotalGb) * 100}%`,
                background: 'var(--sky)',
                borderRadius: '12px 4px 4px 12px',
              }}
            />
            <div
              style={{
                width: `${(other / s.nasTotalGb) * 100}%`,
                background: 'var(--deep)',
                borderRadius: 4,
              }}
            />
            <div
              style={{ flex: 1, background: 'var(--raised)', borderRadius: '4px 12px 12px 4px' }}
            />
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 28px' }}>
            {[
              ['var(--sky)', `Tokenized data, ${gb(dataGb)}`],
              ['var(--deep)', `Everything else, ${gb(other)}`],
              ['#2f3f78', `Free, ${gb(s.nasTotalGb - s.nasUsedGb)}`],
            ].map(([c, t]) => (
              <span key={t}>
                <i
                  style={{
                    display: 'inline-block',
                    width: 12,
                    height: 12,
                    borderRadius: 6,
                    background: c,
                  }}
                />{' '}
                {t}
              </span>
            ))}
          </div>
        </Panel>
      )}
      {u && (
        <Panel>
          <div className="split">
            <h2>Files uploaded by this run</h2>
            <div className="field">
              <label htmlFor="find">Find a file</label>
              <input id="find" type="search" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
          </div>
          <div className="scroll">
            <table style={{ minWidth: 760, tableLayout: 'fixed' }}>
              <thead>
                <tr>
                  <th scope="col" style={{ width: '38%' }}>
                    S3 key
                  </th>
                  <th scope="col" style={{ width: '12%' }}>
                    Size
                  </th>
                  <th scope="col">SHA-384</th>
                </tr>
              </thead>
              <tbody>
                {files.map((f) => (
                  <tr key={f.key}>
                    <th scope="row" className="wrap-any">
                      {f.key}
                    </th>
                    <td>{f.size}</td>
                    <td className="wrap-any">{f.sha384}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="muted">
            {files.length
              ? `Showing ${files.length} of ${num(u.objects)}.`
              : 'No loaded file matches.'}
          </p>
        </Panel>
      )}
    </>
  );
}
